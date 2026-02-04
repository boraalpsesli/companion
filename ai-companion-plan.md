# AI Companion - Implementation Plan

> A fully local, zero-cost AI companion with voice interaction, 3D avatar, vision capabilities, and persistent personality.

## Overview

Build a desktop AI companion that:
- **Talks with you** using speech-to-text and text-to-speech
- **Shows a 3D animated avatar** that reacts to conversation
- **Watches you** via webcam and can see your screen (games, etc.)
- **Has its own personality**, preferences, memories, and opinions
- **Runs 100% locally** with no cloud costs

---

## Tech Stack Decision Matrix

| Component | Primary Choice | Alternative | Rationale |
|-----------|---------------|-------------|-----------|
| **LLM Brain** | Ollama + Llama 3.1 8B | Qwen2.5 7B | Best balance of quality vs. hardware requirements |
| **Speech-to-Text** | Faster-Whisper | Vosk | High accuracy, runs locally, language flexibility |
| **Text-to-Speech** | Piper TTS | Coqui XTTS | Natural voice, low latency, efficient |
| **3D Avatar** | Three.js + VRM | Unity + VRM | Web-native, no game engine overhead |
| **Face Tracking** | MediaPipe | OpenCV | Real-time, accurate, well-documented |
| **Vision AI** | LLaVA 1.6 (via Ollama) | MiniGPT-4 | Multimodal, runs with existing Ollama setup |
| **Desktop App** | Electron | Tauri | Rich ecosystem, better Three.js integration |
| **Backend** | Python FastAPI | Node.js | Better ML library support |
| **Memory/Vector DB** | ChromaDB | Qdrant | Simple, embedded, local-only |

---

## Hardware Requirements

> [!IMPORTANT]
> **Minimum specs for smooth experience:**
> - **GPU**: NVIDIA RTX 2060 (6GB VRAM) or better
> - **RAM**: 16GB system RAM
> - **Storage**: 20GB free space for models
> - **CPU**: Any modern quad-core

> [!TIP]
> **If you have RTX 3060+ (8GB+ VRAM):**
> - Can run larger models (13B parameters)
> - Better vision model quality
> - Faster TTS generation

---

## Architecture

```mermaid
graph TB
    subgraph "User Input"
        MIC[🎤 Microphone]
        CAM[📷 Webcam]
        SCREEN[🖥️ Screen Capture]
    end
    
    subgraph "Processing Layer (Python)"
        STT[Faster-Whisper STT]
        VISION[LLaVA Vision]
        LLM[Ollama LLM]
        TTS[Piper TTS]
        MEMORY[ChromaDB Memory]
    end
    
    subgraph "Presentation Layer (Electron)"
        AVATAR[Three.js VRM Avatar]
        UI[Settings & Chat UI]
    end
    
    MIC --> STT --> LLM
    CAM --> VISION --> LLM
    SCREEN --> VISION
    LLM <--> MEMORY
    LLM --> TTS --> SPEAKER[🔊 Speaker]
    LLM --> AVATAR
    STT --> AVATAR
</mermaid>
```

---

## Project Structure

```
companion/
├── backend/                    # Python FastAPI backend
│   ├── main.py                # FastAPI app entry
│   ├── config.py              # Configuration management
│   ├── requirements.txt       # Python dependencies
│   ├── services/
│   │   ├── llm_service.py     # Ollama integration
│   │   ├── stt_service.py     # Faster-Whisper STT
│   │   ├── tts_service.py     # Piper TTS
│   │   ├── vision_service.py  # LLaVA + screen capture
│   │   └── memory_service.py  # ChromaDB memory
│   ├── personality/
│   │   ├── traits.py          # Personality trait system
│   │   ├── preferences.py     # Likes, dislikes, opinions
│   │   └── prompts.py         # System prompts & templates
│   └── models/                # Pydantic models
│       ├── conversation.py
│       └── memory.py
├── frontend/                   # Electron + React app
│   ├── package.json
│   ├── src/
│   │   ├── main/              # Electron main process
│   │   │   └── index.ts
│   │   ├── renderer/          # React renderer
│   │   │   ├── App.tsx
│   │   │   ├── components/
│   │   │   │   ├── Avatar/    # 3D avatar component
│   │   │   │   │   ├── AvatarCanvas.tsx
│   │   │   │   │   ├── VRMLoader.ts
│   │   │   │   │   ├── LipSync.ts
│   │   │   │   │   └── Expressions.ts
│   │   │   │   ├── Chat/      # Chat interface
│   │   │   │   └── Settings/  # Settings panel
│   │   │   └── hooks/
│   │   │       ├── useVoice.ts
│   │   │       └── useWebSocket.ts
│   │   └── preload/
│   │       └── index.ts
│   └── assets/
│       └── models/            # VRM avatar models
├── scripts/
│   ├── setup.py               # One-click setup script
│   └── download_models.py     # Model downloader
├── docker-compose.yml         # Optional containerization
└── README.md
```

---

## Proposed Changes

### Component 1: Backend Infrastructure

#### [NEW] `backend/main.py`
FastAPI server with WebSocket support for real-time communication:
- WebSocket endpoint for streaming audio/text
- REST endpoints for settings and memory management
- CORS configuration for Electron frontend

#### [NEW] `backend/services/llm_service.py`
Ollama integration with personality injection:
- Session management with conversation history
- System prompt with personality traits
- Context window management (keep last N messages)
- Streaming response support

#### [NEW] `backend/personality/traits.py`
Personality configuration system:
- Define companion's name, backstory
- Trait sliders (humor, formality, enthusiasm, etc.)
- Interest topics and opinions
- Response style preferences

---

### Component 2: Voice Pipeline

#### [NEW] `backend/services/stt_service.py`
Real-time speech recognition:
- Faster-Whisper with GPU acceleration
- Voice Activity Detection (VAD) for silence detection
- Streaming transcription support
- Language auto-detection

#### [NEW] `backend/services/tts_service.py`
Natural text-to-speech:
- Piper TTS with custom voice models
- Emotion-aware synthesis (happy, sad, excited)
- Audio streaming to frontend
- Phoneme extraction for lip sync

---

### Component 3: Vision System

#### [NEW] `backend/services/vision_service.py`
Multimodal vision processing:
- Screen capture using `mss` library
- Webcam capture using OpenCV
- Image processing and resizing
- LLaVA integration via Ollama
- Periodic "what's happening" analysis

---

### Component 4: 3D Avatar (Frontend)

#### [NEW] `frontend/src/renderer/components/Avatar/AvatarCanvas.tsx`
Three.js VRM avatar renderer:
- VRM model loading and display
- Camera and lighting setup
- Animation mixer for expressions

#### [NEW] `frontend/src/renderer/components/Avatar/LipSync.ts`
Lip synchronization system:
- Phoneme-to-viseme mapping
- Blend shape animation
- Timing synchronization with audio

#### [NEW] `frontend/src/renderer/components/Avatar/Expressions.ts`
Facial expression system:
- Emotion detection from LLM responses
- BlendShape animations (happy, sad, angry, surprised)
- Eye tracking and blinking
- Idle animations

---

### Component 5: Memory & Personality

#### [NEW] `backend/services/memory_service.py`
Long-term memory with ChromaDB:
- Conversation embedding and storage
- Semantic search for relevant memories
- User preference tracking
- Important event tagging

---

## User Review Required

> [!WARNING]
> **Hardware Compatibility Check**
> Please confirm your GPU and RAM specs so I can optimize model choices:
> 1. What is your GPU model and VRAM size?
> 2. How much system RAM do you have?
> 3. Do you prefer faster responses or higher quality?

> [!IMPORTANT]
> **Personality Customization**
> Before implementation, consider:
> 1. What personality traits should your companion have?
> 2. Should it have a specific name or backstory?
> 3. What topics/interests should it care about?
> 4. Should it be formal, casual, or playful?

> [!CAUTION]
> **Avatar Model**
> You'll need a VRM avatar model. Options:
> 1. **Create custom**: Use VRoid Studio (free) to design your own
> 2. **Use existing**: Download from VRoid Hub or Booth.pm
> 3. **Start with default**: I can include a basic anime-style avatar

---

## Verification Plan

### Automated Tests

| Test | Command | Description |
|------|---------|-------------|
| Backend Unit Tests | `cd backend && pytest tests/ -v` | Test LLM, TTS, STT services |
| Frontend Build | `cd frontend && npm run build` | Verify TypeScript compilation |
| API Integration | `cd backend && pytest tests/test_api.py` | Test WebSocket and REST endpoints |

### Manual Verification

#### Phase 1: Voice Loop Test
1. Start the backend: `cd backend && python main.py`
2. Start frontend: `cd frontend && npm run dev`
3. Click microphone button and speak
4. Verify: 
   - Speech is transcribed in real-time
   - AI responds with text
   - Response is spoken back with Piper voice
   - Latency is under 2 seconds

#### Phase 2: Vision Test
1. Enable screen capture in settings
2. Open a video game or video
3. Ask "What am I looking at right now?"
4. Verify: AI describes what's on screen accurately

#### Phase 3: Avatar Test
1. Load VRM avatar in interface
2. Have a conversation
3. Verify:
   - Lips sync with speech
   - Expressions change based on emotion
   - Avatar blinks and has idle animations

#### Phase 4: Memory Test
1. Tell the AI your favorite color/food/game
2. Close and restart the application
3. Ask "What's my favorite [thing]?"
4. Verify: AI remembers previous information

---

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Project scaffolding
- [ ] Ollama setup and configuration
- [ ] Basic FastAPI backend
- [ ] Simple text chat working

### Phase 2: Voice (Week 2)
- [ ] Integrate Faster-Whisper
- [ ] Integrate Piper TTS
- [ ] Real-time voice conversation

### Phase 3: Vision (Week 3)
- [ ] Screen capture
- [ ] Webcam capture
- [ ] LLaVA integration

### Phase 4: Avatar (Week 4)
- [ ] Three.js + VRM setup
- [ ] Lip sync
- [ ] Expressions and animations

### Phase 5: Memory & Personality (Week 5)
- [ ] ChromaDB integration
- [ ] Personality system
- [ ] Long-term memory

### Phase 6: Polish (Week 6)
- [ ] Electron packaging
- [ ] System tray
- [ ] Settings UI
- [ ] Performance optimization

---

## Cost Analysis

| Component | Cost |
|-----------|------|
| Ollama | $0 - Open source |
| Llama 3.1 8B | $0 - Open weights |
| Faster-Whisper | $0 - Open source |
| Piper TTS | $0 - Open source |
| LLaVA | $0 - Open source |
| Three.js | $0 - Open source |
| ChromaDB | $0 - Open source |
| **Total** | **$0** |

> All components are 100% free and run locally on your machine!
