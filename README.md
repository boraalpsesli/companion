# AI Companion

A fully local AI companion with voice interaction, 3D avatar, vision capabilities, and persistent personality.

## Features

- 🗣️ **Voice Interaction** - Talk naturally using Faster-Whisper (STT) and Piper (TTS)
- 👁️ **Vision** - See your screen and webcam with LLaVA
- 🎭 **3D Avatar** - Animated VRM avatar with lip sync and expressions
- 🧠 **Memory** - Remembers your conversations with ChromaDB
- 💭 **Personality** - Has its own traits, preferences, and opinions
- 🆓 **100% Free** - Runs entirely locally with no cloud costs

## Requirements

- **GPU**: NVIDIA RTX 2060+ (6GB+ VRAM) - You have RTX 4060 ✓
- **RAM**: 16GB+ - You have 16GB ✓
- **OS**: Windows 11 ✓
- **Ollama**: [Install from ollama.ai](https://ollama.ai)

## Quick Start (Docker)

### 1. First Time Setup

This downloads all AI models and installs dependencies:

```bash
docker-compose --profile setup up
```

> ⏳ This will take a few minutes to download Llama 3.1 8B (~4.7GB) and LLaVA 7B (~4.5GB)

### 2. Run the Application

**Start backend + Ollama:**
```bash
docker-compose up -d
```

**Start the Electron app** (needs host for display):
```bash
cd frontend
npm run dev
```

> **Why Electron on host?** Electron needs direct access to your display, audio, and GPU for the 3D avatar. The backend (AI brain) runs fully in Docker.

### 3. Verify Everything is Running

```bash
# Check containers
docker-compose ps

# Check Ollama models
docker exec companion-ollama ollama list

# View backend logs
docker-compose logs -f backend
```

## Project Structure

```
companion/
├── backend/           # Python FastAPI server
│   ├── main.py       # WebSocket API
│   ├── services/     # LLM, STT, TTS, Vision
│   ├── personality/  # Traits and prompts
│   └── models/       # Pydantic schemas
├── frontend/          # Electron + React app
│   ├── electron/     # Main/preload processes
│   └── src/          # React components
└── docker-compose.yml
```

## Tech Stack

| Component | Technology |
|-----------|------------|
| LLM | Ollama + Llama 3.1 8B |
| STT | Faster-Whisper |
| TTS | Piper |
| Vision | LLaVA |
| Avatar | Three.js + VRM |
| Frontend | Electron + React |
| Backend | FastAPI + WebSocket |
| Memory | ChromaDB |

## License

MIT
