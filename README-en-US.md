# XiFan TalkCode

**English** | [简体中文](README.md) | [繁體中文](README-zh-HK.md) | [日本語](README-ja-JP.md) | [한국어](README-ko-KR.md)

> **AI-Powered Voice Coding Assistant - Code as Naturally as You Speak**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Early%20Access-blueviolet)
![App Store](https://img.shields.io/badge/App%20Store-Lite%20Under%20Review-informational)

---

## Overview

XiFan TalkCode is an Electron-based desktop dictation application that uses whisper.cpp and NVIDIA Parakeet for speech-to-text transcription. It supports local (privacy-focused), cloud (OpenAI/Groq API), and hybrid processing modes with AI-powered text enhancement via multiple providers (OpenAI, Anthropic, Google Gemini, Groq, local GGUF models).

## Key Features

- **Smart Speech Recognition** - Whisper.cpp + NVIDIA Parakeet, supporting 58 languages
- **AI-Powered Enhancement** - Integrated GPT/Claude/Gemini/Groq for intelligent text optimization
- **Privacy First** - Full local processing support, no data upload
- **Custom Dictionary** - Improve recognition accuracy for technical terms, names, and brands
- **Agent Naming** - Name your AI assistant and issue voice commands
- **Cross-Platform** - macOS, Windows, and Linux support

## Product Editions

| Edition | Description | Status |
|---------|-------------|--------|
| **XiFan TalkCode Lite** | Free, cloud speech recognition | Under Apple App Store Review |
| **XiFan TalkCode** | Full version, local + cloud, AI enhancement | Early Access |

## Tech Stack

- **Desktop**: Electron 36 + React 19 + TypeScript
- **Speech Recognition**: Whisper.cpp + NVIDIA Parakeet (sherpa-onnx) + OpenAI/Groq API
- **AI Inference**: OpenAI, Anthropic, Google Gemini, Groq, Local GGUF (llama.cpp)
- **Database**: better-sqlite3 local storage
- **UI**: Tailwind CSS v4 + shadcn/ui
- **Build**: Vite

## Installation

### XiFan TalkCode Lite (macOS App Store)

Lite edition has been submitted for Apple App Store review. Once approved, install directly from the App Store.

### XiFan TalkCode (Full Version)

#### Build from Source

```bash
# Clone the repository
git clone https://github.com/e2ec-it/xifan-talkcode-releases.git
cd xifan-talkcode-releases/src

# Install dependencies
npm install

# Download Whisper model (required for local speech recognition)
npm run download:whisper-cpp

# Start development mode
npm run dev
```

#### Build the App

```bash
# Package for current platform (no signing certificate required)
npm run pack

# Build for distribution
npm run build
```

#### Pre-built Packages

Download from [Releases](https://github.com/e2ec-it/xifan-talkcode-releases/releases):

| Platform | Format |
|----------|--------|
| **macOS (Apple Silicon)** | `.dmg` / `.zip` |
| **macOS (Intel)** | `.dmg` / `.zip` |
| **Windows** | `.exe` (installer + portable) |
| **Linux** | `.AppImage` / `.deb` / `.rpm` |

> **macOS Note**: The full version is not yet on the App Store. You may need to run on first launch:
> ```bash
> xattr -cr "/Applications/XiFan TalkCode.app"
> ```

## System Requirements

- **Node.js 18+** and npm
- **macOS 10.15+**, **Windows 10+**, or **Linux**
- On macOS, Globe key support requires Xcode Command Line Tools: `xcode-select --install`

## Supported AI Models

### Cloud Inference
- **OpenAI**: GPT-5.2, GPT-5 Mini, GPT-4.1 series
- **Anthropic**: Claude Sonnet 4.5, Claude Haiku 4.5, Claude Opus 4.5
- **Google Gemini**: Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash Lite
- **Groq**: Qwen3 32B, GPT-OSS 120B/20B, LLaMA 3.3 70B

### Local Inference
- Run GGUF models via llama.cpp (Qwen3, Qwen2.5, LLaMA 3.x, Mistral, etc.)

### Speech Recognition
- **Local**: Whisper.cpp (tiny ~ large), NVIDIA Parakeet
- **Cloud**: OpenAI Whisper API, Groq Whisper

## Project Structure

```
src/
├── main.js                 # Electron main process entry
├── preload.js              # Secure IPC bridge
├── src/
│   ├── components/         # React UI components
│   ├── hooks/              # React Hooks
│   ├── helpers/            # Main process helper modules
│   ├── services/           # AI reasoning services
│   ├── config/             # Configuration and constants
│   ├── models/             # Model registry
│   ├── utils/              # Utility functions
│   └── i18n/               # Internationalization
├── resources/              # Platform resources and native code
├── scripts/                # Build and download scripts
└── tests/                  # Test files
```

## Development

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:run

# Development mode (hot reload)
npm run dev
```

## Privacy & Security

- Full local processing support — voice data never leaves your device
- API keys encrypted via SecureCache
- Electron Context Isolation enabled
- No telemetry data collection

## License

Open source under MIT License.

## Contact

- **GitHub Issues**: [Report an Issue](https://github.com/e2ec-it/xifan-talkcode-releases/issues)

---

© 2026 E2E Consulting LLC. All rights reserved.
