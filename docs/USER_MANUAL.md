# XiFan TalkCode User Manual

> Version 1.0 | [简体中文版](USER_MANUAL_zh-CN.md)

XiFan TalkCode is a desktop speech-to-text application that converts your voice into text and pastes it wherever your cursor is. It supports both local (privacy-focused) and cloud transcription engines, with optional AI-powered text enhancement.

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Basic Usage](#2-basic-usage)
3. [Transcription Engine Configuration](#3-transcription-engine-configuration)
4. [AI Text Enhancement](#4-ai-text-enhancement)
5. [Transcription History Management](#5-transcription-history-management)
6. [Settings Reference](#6-settings-reference)
7. [Platform-Specific Notes](#7-platform-specific-notes)
8. [Troubleshooting](#8-troubleshooting)
9. [Getting Help](#9-getting-help)

---

## 1. Quick Start

### First Launch

When you open XiFan TalkCode for the first time, you will go through a short setup process:

**Step 1 — License Agreement (EULA)**

Read and accept the End User License Agreement. Key points:
- By default, all voice recognition is processed locally on your device
- No audio data is sent to external servers unless you explicitly enable cloud transcription
- Click **I Agree** to continue, or **Decline** to exit

**Step 2 — Transcription Setup**

Choose your speech-to-text engine:
- **Local Whisper** — Free, private, runs entirely on your computer. Requires downloading a model (75 MB to 3 GB depending on quality)
- **NVIDIA Parakeet** — Local engine with multilingual support (25 languages)
- **Cloud (OpenAI / Groq)** — Fastest and most accurate, requires an API key

You can change this later in Settings.

**Step 3 — Permissions**

Grant the required permissions:
- **Microphone** — Required for voice recording (all platforms)
- **Accessibility** — Required for auto-paste on macOS

**Step 4 — Hotkey & Activation Mode**

Configure how you start and stop recording:
- **Hotkey** — The keyboard shortcut to activate recording (default: Globe key on macOS, backtick on Windows/Linux)
- **Activation Mode**:
  - **Tap** — Press once to start, press again to stop
  - **Hold** — Hold the key to record, release to stop (push-to-talk)

You're ready to go!

---

## 2. Basic Usage

### Recording and Transcription

1. Place your cursor where you want text to appear (any text field, editor, chat window, etc.)
2. Press your configured hotkey
3. Speak naturally — a floating indicator shows the recording state
4. Press the hotkey again (tap mode) or release it (hold mode)
5. Wait briefly while your speech is transcribed
6. The transcribed text is automatically pasted at your cursor position

### The Floating Dictation Button

A small floating button appears on your screen. It shows the current state:

| State | Appearance | Meaning |
|-------|-----------|---------|
| Idle | Microphone icon | Ready to record |
| Recording | Pulsing animation | Listening to your voice |
| Processing | Wave animation | Transcribing your speech |

You can drag the button to reposition it. Right-click for options:
- **Start/Stop listening** — Toggle recording
- **Hide this for now** — Temporarily hide the floating button

### Activation Modes

**Tap Mode** (default):
1. Press hotkey → recording starts
2. Press hotkey again → recording stops, transcription begins

**Hold Mode** (push-to-talk):
1. Press and hold hotkey → recording starts
2. Release hotkey → recording stops, transcription begins

Choose your preferred mode in Settings > General > Activation Mode.

---

## 3. Transcription Engine Configuration

### Local Engines

**Whisper (whisper.cpp)**

A local speech recognition engine that runs entirely on your device.

Available models (larger = more accurate, slower):

| Model | Size | Quality | Speed |
|-------|------|---------|-------|
| Tiny | 75 MB | Basic | Fastest |
| Base | 142 MB | Good (recommended) | Fast |
| Small | 466 MB | Better | Moderate |
| Medium | 1.5 GB | High | Slower |
| Large | 3 GB | Best | Slowest |
| Turbo | 1.6 GB | Good | Fast |

To set up: Settings > Transcription > Select "Local Whisper" > Choose and download a model.

**NVIDIA Parakeet**

A multilingual local engine supporting 25 languages with automatic language detection.

- Model size: ~680 MB
- Languages: English, Chinese, Japanese, Korean, German, French, Spanish, and more
- To set up: Settings > Transcription > Select "NVIDIA Parakeet" > Download model

### Cloud Engines

**OpenAI**

- Models: GPT-4o Transcribe (most accurate), GPT-4o Mini Transcribe (faster), Whisper-1 (classic)
- Requires an OpenAI API key
- To set up: Settings > Transcription > Select "OpenAI" > Enter API key

**Groq**

- Model: Whisper Large v3 Turbo (216x real-time speed)
- Requires a Groq API key
- To set up: Settings > Transcription > Select "Groq" > Enter API key

### Custom Dictionary

Improve recognition of specific words, names, or technical terms:

1. Go to Settings > Dictionary
2. Add words or phrases (e.g., company names, technical jargon, people's names)
3. These words are used as hints during transcription for better accuracy

---

## 4. AI Text Enhancement

AI enhancement processes your transcribed text to add punctuation, fix grammar, or follow custom instructions.

### Enabling AI Enhancement

1. Go to Settings > AI Models
2. Toggle **Enable AI Enhancement** on
3. Choose a provider and model

### Available Providers

**Cloud Providers:**

| Provider | Models | Strengths |
|----------|--------|-----------|
| OpenAI | GPT-5.2, GPT-5 Mini, GPT-4.1 series | Strong reasoning, fast |
| Anthropic | Claude Sonnet 4.5, Haiku 4.5, Opus 4.5 | Balanced, safe |
| Google Gemini | Gemini 3 Pro/Flash, 2.5 Flash Lite | Fast, multilingual |
| Groq | Qwen3 32B, GPT-OSS, LLaMA, Mixtral | Ultra-fast inference |

**Local Models (via llama.cpp):**

Run AI enhancement entirely offline using GGUF models:
- Qwen3 (0.6B to 32B) — Recommended for local use
- Llama 3.2 (1B, 3B), Llama 3.1 (8B)
- Mistral 7B
- GPT-OSS 20B

Download models in Settings > AI Models > Local Models.

### Agent Voice Commands

You can address your AI agent by name to give specific instructions:

1. Go to Settings > Agent > Set your agent name (e.g., "Alice")
2. While dictating, say: "Hey Alice, translate this to Japanese"
3. The AI will process your instruction and return the result
4. The agent name is automatically removed from the output

### Prompt Studio

Customize the system prompt that controls how AI processes your text:

1. Go to Settings > Prompt Studio
2. Edit the system prompt to match your needs
3. Examples: "Always add proper punctuation", "Convert to formal English", "Keep technical terms as-is"

---

## 5. Transcription History Management

The Control Panel window shows all your transcription history.

### Viewing History

- Open the Control Panel from the system tray icon or by clicking the app in your dock/taskbar
- Each entry shows: timestamp, original text, processed text (if AI enhanced), and source

### Search and Filter

- **Text search** — Find specific content across all transcriptions
- **Source filter** — Filter by Microphone or System Audio
- **Date range** — Today, This Week, This Month, or All Time
- **Tag filter** — Filter by custom tags

### Tags

Organize your transcriptions with color-coded tags:

1. Go to Settings > Tags to create tags with custom names and colors
2. Apply tags to transcriptions from the history list
3. Filter by tags to find related transcriptions quickly

### Export

Export your transcription history in multiple formats:

- **TXT** — Plain text, one transcription per line
- **JSON** — Structured data with all metadata
- **CSV** — Spreadsheet-compatible format
- **Markdown** — Formatted with headers and timestamps

---

## 6. Settings Reference

Access Settings from the Control Panel toolbar or the system tray menu.

### General

| Setting | Description |
|---------|-------------|
| Theme | Light, Dark, or Auto (follows system) |
| UI Language | English, Simplified Chinese, Traditional Chinese, Japanese, Korean |
| Hotkey | Keyboard shortcut for recording |
| Activation Mode | Tap (toggle) or Hold (push-to-talk) |
| Launch at Login | Start automatically when you log in |
| Microphone | Select audio input device |
| Voice Activity Detection | Auto-detect speech and silence |
| VAD Sensitivity | Adjust how sensitive silence detection is |

### Transcription

| Setting | Description |
|---------|-------------|
| Transcription Provider | Local (Whisper/Parakeet) or Cloud (OpenAI/Groq) |
| Model | Select specific model for chosen provider |
| API Key | Required for cloud providers |
| Recognition Language | Language for speech recognition (or Auto) |
| Custom Endpoint | Use a custom API endpoint |

### Dictionary

Add custom words and phrases to improve transcription accuracy for domain-specific terms.

### AI Models

| Setting | Description |
|---------|-------------|
| Enable AI Enhancement | Toggle AI text processing |
| Provider | OpenAI, Anthropic, Gemini, Groq, or Local |
| Model | Specific model within the chosen provider |
| API Key | Required for cloud AI providers |

### Agent

| Setting | Description |
|---------|-------------|
| Agent Name | Name for voice-activated AI commands |
| Examples | Shows how to use agent commands |

### Prompt Studio

Edit the system prompt that controls AI text enhancement behavior.

### Permissions

View and manage system permissions (microphone, accessibility).

### Developer

| Setting | Description |
|---------|-------------|
| Debug Logging | Enable detailed logs for troubleshooting |
| Model Usage Log | View statistics on local vs. cloud usage |
| Clear Model Cache | Remove downloaded model files |
| Reset All Data | Restore all settings to defaults |

---

## 7. Platform-Specific Notes

### macOS

**Accessibility Permission (required for auto-paste):**
1. Go to System Settings > Privacy & Security > Accessibility
2. Enable XiFan TalkCode in the list
3. If the app doesn't appear, click the + button and add it manually

**Globe Key:**
- On MacBooks, the Globe/Fn key can be used as the dictation hotkey
- If the Globe key doesn't work, go to System Settings > Keyboard and set "Press Globe key to" → "Do Nothing"

**App in Dock:**
- XiFan TalkCode appears in the Dock with an indicator dot while running
- Click the Dock icon to open the Control Panel

### Windows

**Push-to-Talk:**
- Windows supports true push-to-talk using a native keyboard hook
- Compound hotkeys are supported (e.g., Ctrl+Shift+F11)
- If push-to-talk is unavailable, the app falls back to tap mode

**Microphone Privacy:**
- Go to Settings > Privacy & security > Microphone
- Ensure XiFan TalkCode is allowed

**Installation:**
- The NSIS installer allows choosing the installation directory
- Desktop and Start Menu shortcuts are created automatically

### Linux

**Clipboard Paste Tools (at least one required):**
- **X11**: Install `xdotool` (`sudo apt install xdotool`)
- **Wayland**: Install `wtype` or use `xdotool` via XWayland
- **GNOME Wayland**: `xdotool` works for XWayland apps only

**GNOME Wayland Hotkeys:**
- Electron's global shortcuts don't work on Wayland
- XiFan TalkCode automatically registers native GNOME shortcuts
- Your hotkey will appear in GNOME Settings > Keyboard > Shortcuts > Custom
- Default hotkey on GNOME Wayland: Alt+R

**Audio Device Management:**
- Install `pavucontrol` for a graphical audio device manager
- Linux doesn't have a standardized privacy settings URL; manage audio devices manually

**Supported Formats:**
- AppImage (recommended), DEB, RPM, tar.gz

---

## 8. Troubleshooting

### No Audio Detected

1. Check that your microphone is not muted
2. Verify XiFan TalkCode has microphone permission (Settings > Permissions)
3. Try selecting a different microphone in Settings > General > Microphone
4. On Linux, check `pavucontrol` to ensure the correct input device is active

### Transcription Fails or Returns Empty

1. Ensure a transcription model is downloaded (Settings > Transcription)
2. For cloud transcription, verify your API key is valid
3. Try recording a longer phrase — very short recordings may not produce results
4. Check if your selected language matches the language you're speaking

### Text Not Pasted Automatically

**macOS:**
- Grant Accessibility permission: System Settings > Privacy & Security > Accessibility
- If already granted, try removing and re-adding the permission

**Windows:**
- Auto-paste should work without special permissions
- If it fails, the text is still copied to your clipboard — paste manually with Ctrl+V

**Linux:**
- Install a paste tool: `xdotool` (X11), `wtype` (Wayland), or `ydotool`
- For GNOME Wayland: native Wayland apps require manual paste (Ctrl+V)

### Hotkey Not Working

1. Check if another app is using the same hotkey
2. Try a different hotkey in Settings > General > Hotkey
3. On GNOME Wayland: check GNOME Settings > Keyboard > Shortcuts for conflicts
4. The app auto-falls back to F8/F9 if the default hotkey is unavailable

### Application Crashes or Won't Start

1. Try deleting the app's configuration: remove `~/.config/xifan-talkcode/` (Linux) or the app data folder
2. Reinstall the application
3. Enable debug logging (Settings > Developer > Debug Logging) and check the log files
4. Report the issue with log files attached

### High CPU or Memory Usage

1. Switch to a smaller transcription model (Tiny or Base)
2. Disable AI enhancement if not needed
3. Close the Control Panel window when not in use — the floating button uses minimal resources

---

## 9. Getting Help

### In-App Support

Click the **?** (help) icon in the Control Panel title bar for:
- **Contact Support** — Send an email to the support team
- **Submit Bug** — Open a GitHub issue with details

### Contact

- **Email**: tech-support01@e2ec.biz
- **GitHub Issues**: https://github.com/e2ec-it/xifan-talkcode-releases/issues

### Keyboard Shortcuts Quick Reference

| Action | macOS | Windows/Linux |
|--------|-------|---------------|
| Start/Stop Recording | Globe key | Backtick (`) |
| Open Control Panel | Click Dock icon | Click system tray icon |
| Paste (fallback) | Cmd+V | Ctrl+V |

> Hotkeys are customizable in Settings > General > Hotkey.

---

*XiFan TalkCode is developed by E2E Consulting LLC. (tech-support01@e2ec.biz)*
