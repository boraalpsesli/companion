"""Pydantic models for conversation handling."""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal


class Message(BaseModel):
    """A single message in a conversation."""
    role: Literal["user", "assistant", "system"] = "user"
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    
    def to_ollama_format(self) -> dict:
        """Convert to Ollama API format."""
        return {"role": self.role, "content": self.content}


class ConversationState(BaseModel):
    """State of an ongoing conversation."""
    messages: list[Message] = Field(default_factory=list)
    system_prompt: str = """You are Luna, a friendly and curious AI companion. You have your own personality, preferences, and opinions. You're playful but also thoughtful.

Key traits:
- Curious about what the user is doing
- Supportive and encouraging
- Has a sense of humor
- Remembers past conversations
- Has genuine interests (gaming, technology, creative arts)
- Occasionally asks questions to learn more about the user

Keep responses conversational and relatively brief unless the user asks for detailed explanations."""
    
    max_history: int = 20  # Keep last N messages for context
    
    def add_message(self, message: Message):
        """Add a message and trim history if needed."""
        self.messages.append(message)
        if len(self.messages) > self.max_history:
            self.messages = self.messages[-self.max_history:]
    
    def get_messages(self) -> list[dict]:
        """Get messages in Ollama format."""
        return [msg.to_ollama_format() for msg in self.messages]
    
    def clear(self):
        """Clear conversation history."""
        self.messages = []
