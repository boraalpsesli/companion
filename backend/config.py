"""Configuration management for AI Companion backend."""

from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Server
    host: str = "127.0.0.1"
    port: int = 8765
    debug: bool = False
    
    # Ollama
    ollama_host: str = "http://localhost:11434"
    llm_model: str = "llama3.1:8b"
    vision_model: str = "llava:7b"
    
    # STT (Faster-Whisper)
    whisper_model: str = "base"  # tiny, base, small, medium, large-v3
    whisper_device: str = "cuda"  # cuda, cpu
    whisper_compute_type: str = "float16"  # float16, int8
    
    # TTS (Piper)
    piper_voice: str = "en_US-amy-medium"
    piper_speed: float = 1.0
    
    # Memory
    memory_dir: Path = Path("./data/memory")
    memory_collection: str = "companion_memory"
    
    # Vision
    screen_capture_interval: float = 5.0  # seconds
    webcam_enabled: bool = False
    
    # Personality
    companion_name: str = "Luna"
    
    class Config:
        env_file = ".env"
        env_prefix = "COMPANION_"


settings = Settings()
