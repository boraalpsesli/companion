"""LLM Service - Ollama integration for AI conversation."""

from typing import AsyncGenerator
import ollama
from ollama import AsyncClient

from config import settings


class LLMService:
    """Manages LLM interactions via Ollama."""
    
    def __init__(self):
        self.client = AsyncClient(host=settings.ollama_host)
        self.model = settings.llm_model
        self.is_ready = False
    
    async def initialize(self):
        """Initialize the LLM service and verify model availability."""
        try:
            # Check if model is available
            models = await self.client.list()
            available_models = [m['name'] for m in models.get('models', [])]
            
            if self.model not in available_models and f"{self.model}:latest" not in available_models:
                print(f"⚠️  Model {self.model} not found. Available: {available_models}")
                print(f"   Run: ollama pull {self.model}")
            else:
                print(f"✅ LLM Model ready: {self.model}")
                self.is_ready = True
                
        except Exception as e:
            print(f"❌ Failed to connect to Ollama: {e}")
            print("   Make sure Ollama is running: ollama serve")
    
    async def chat(
        self,
        messages: list[dict],
        system_prompt: str | None = None
    ) -> str:
        """Send a chat request and get complete response."""
        full_messages = []
        
        if system_prompt:
            full_messages.append({"role": "system", "content": system_prompt})
        
        full_messages.extend(messages)
        
        response = await self.client.chat(
            model=self.model,
            messages=full_messages
        )
        
        return response['message']['content']
    
    async def chat_stream(
        self,
        messages: list[dict],
        system_prompt: str | None = None
    ) -> AsyncGenerator[str, None]:
        """Stream chat response chunk by chunk."""
        full_messages = []
        
        if system_prompt:
            full_messages.append({"role": "system", "content": system_prompt})
        
        full_messages.extend(messages)
        
        try:
            async for chunk in await self.client.chat(
                model=self.model,
                messages=full_messages,
                stream=True
            ):
                if 'message' in chunk and 'content' in chunk['message']:
                    yield chunk['message']['content']
        except Exception as e:
            print(f"❌ LLM Error: {e}")
            yield f"Sorry, I encountered an error: {str(e)}"
