"""FastAPI main entry point for AI Companion backend."""

import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from config import settings
from services.llm_service import LLMService
from models.conversation import Message, ConversationState


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize and cleanup services on startup/shutdown."""
    # Startup
    print(f"🚀 Starting AI Companion Backend...")
    print(f"   LLM Model: {settings.llm_model}")
    print(f"   Ollama: {settings.ollama_host}")
    
    # Initialize LLM service
    app.state.llm = LLMService()
    await app.state.llm.initialize()
    
    yield
    
    # Shutdown
    print("👋 Shutting down AI Companion Backend...")


app = FastAPI(
    title="AI Companion Backend",
    description="Local AI companion with voice, vision, and personality",
    version="0.1.0",
    lifespan=lifespan
)

# CORS for Electron frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Electron app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Store active connections
class ConnectionManager:
    """Manages WebSocket connections."""
    
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self.conversation_states: dict[str, ConversationState] = {}
    
    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections.append(websocket)
        self.conversation_states[client_id] = ConversationState()
        print(f"✅ Client connected: {client_id}")
    
    def disconnect(self, websocket: WebSocket, client_id: str):
        self.active_connections.remove(websocket)
        if client_id in self.conversation_states:
            del self.conversation_states[client_id]
        print(f"❌ Client disconnected: {client_id}")
    
    async def send_message(self, websocket: WebSocket, message: dict):
        await websocket.send_json(message)


manager = ConnectionManager()


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "companion_name": settings.companion_name,
        "llm_model": settings.llm_model
    }


@app.get("/api/settings")
async def get_settings():
    """Get current companion settings."""
    return {
        "name": settings.companion_name,
        "llm_model": settings.llm_model,
        "vision_model": settings.vision_model,
        "whisper_model": settings.whisper_model,
        "piper_voice": settings.piper_voice
    }


@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    """WebSocket endpoint for real-time chat communication."""
    await manager.connect(websocket, client_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_json()
            message_type = data.get("type", "text")
            
            if message_type == "text":
                # Text message - send to LLM
                user_message = data.get("content", "")
                
                # Get conversation state
                state = manager.conversation_states.get(client_id)
                if state:
                    state.add_message(Message(role="user", content=user_message))
                
                # Stream response from LLM
                await manager.send_message(websocket, {
                    "type": "response_start",
                    "content": ""
                })
                
                full_response = ""
                async for chunk in app.state.llm.chat_stream(
                    messages=state.get_messages() if state else [],
                    system_prompt=state.system_prompt if state else None
                ):
                    full_response += chunk
                    await manager.send_message(websocket, {
                        "type": "response_chunk",
                        "content": chunk
                    })
                
                # Add assistant response to conversation
                if state:
                    state.add_message(Message(role="assistant", content=full_response))
                
                await manager.send_message(websocket, {
                    "type": "response_end",
                    "content": full_response
                })
                
            elif message_type == "ping":
                await manager.send_message(websocket, {"type": "pong"})
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, client_id)


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )
