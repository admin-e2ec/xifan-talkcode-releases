# XiFan TalkCode - 羲梵 TalkCode

[English](README-en-US.md) | [简体中文](README.md) | **繁體中文** | [日本語](README-ja-JP.md) | [한국어](README-ko-KR.md)

> **智能語音編程助手 - 讓編程像說話一樣自然**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Early%20Access-blueviolet)
![App Store](https://img.shields.io/badge/App%20Store-Lite%20版審核中-informational)

---

## 項目概述

XiFan TalkCode（羲梵 TalkCode）是一款基於 Electron 的桌面語音轉文字應用程式，使用 whisper.cpp 和 NVIDIA Parakeet 進行語音識別。支援本地（隱私優先）、雲端（OpenAI/Groq API）和混合處理模式，並整合多家 AI 供應商（OpenAI、Anthropic、Google Gemini、Groq、本地 GGUF 模型）進行智能文本增強。

## 核心特性

- **智能語音識別** - 基於 Whisper.cpp + NVIDIA Parakeet，支援 58 種語言
- **AI 增強處理** - 整合 GPT/Claude/Gemini/Groq，智能優化輸出文本
- **隱私優先** - 支援 100% 本地處理，資料不上傳
- **自訂詞典** - 提高專業術語、人名、品牌名的識別準確率
- **Agent 命名** - 為 AI 助手命名，透過語音下達指令
- **跨平台** - 支援 macOS、Windows、Linux

## 產品版本

| 版本 | 說明 | 狀態 |
|------|------|------|
| **XiFan TalkCode Lite** | 免費版，雲端語音識別 | Apple App Store 審核中 |
| **XiFan TalkCode** | 完整版，本地+雲端處理，AI 增強 | Early Access |

## 技術棧

- **桌面框架**: Electron 36 + React 19 + TypeScript
- **語音識別**: Whisper.cpp + NVIDIA Parakeet (sherpa-onnx) + OpenAI/Groq API
- **AI 推理**: OpenAI、Anthropic、Google Gemini、Groq、本地 GGUF (llama.cpp)
- **資料庫**: better-sqlite3 本地儲存
- **UI**: Tailwind CSS v4 + shadcn/ui
- **建構工具**: Vite

## 安裝使用

### XiFan TalkCode Lite (macOS App Store)

Lite 版已提交 Apple App Store 審核，通過後可直接從 App Store 下載安裝。

### XiFan TalkCode（完整版）

#### 從原始碼建構

```bash
# 複製倉庫
git clone https://github.com/e2ec-it/xifan-talkcode-releases.git
cd xifan-talkcode-releases/src

# 安裝依賴
npm install

# 下載 Whisper 模型（本地語音識別需要）
npm run download:whisper-cpp

# 執行開發環境
npm run dev
```

#### 打包應用

```bash
# 打包當前平台（無需簽名憑證）
npm run pack

# 建構分發版本
npm run build
```

#### 預建構安裝包

從 [Releases](https://github.com/e2ec-it/xifan-talkcode-releases/releases) 下載：

| 平台 | 格式 |
|------|------|
| **macOS (Apple Silicon)** | `.dmg` / `.zip` |
| **macOS (Intel)** | `.dmg` / `.zip` |
| **Windows** | `.exe`（安裝包 + 攜帶版） |
| **Linux** | `.AppImage` / `.deb` / `.rpm` |

> **macOS 注意**：完整版暫未上架 App Store，首次開啟可能需要執行：
> ```bash
> xattr -cr "/Applications/XiFan TalkCode.app"
> ```

## 系統需求

- **Node.js 18+** 和 npm
- **macOS 10.15+**、**Windows 10+** 或 **Linux**
- macOS 上使用 Globe 鍵需要 Xcode 命令列工具：`xcode-select --install`

## 支援的 AI 模型

### 雲端推理
- **OpenAI**: GPT-5.2, GPT-5 Mini, GPT-4.1 系列
- **Anthropic**: Claude Sonnet 4.5, Claude Haiku 4.5, Claude Opus 4.5
- **Google Gemini**: Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash Lite
- **Groq**: Qwen3 32B, GPT-OSS 120B/20B, LLaMA 3.3 70B

### 本地推理
- 透過 llama.cpp 執行 GGUF 模型（Qwen3、Qwen2.5、LLaMA 3.x、Mistral 等）

### 語音識別
- **本地**: Whisper.cpp (tiny ~ large), NVIDIA Parakeet
- **雲端**: OpenAI Whisper API, Groq Whisper

## 開發

```bash
# 執行測試
npm test

# 執行測試（含覆蓋率）
npm run test:run

# 開發模式（熱重載）
npm run dev
```

## 隱私與安全

- 支援 100% 本地處理，語音資料不上傳雲端
- API 金鑰透過 SecureCache 加密儲存
- Electron Context Isolation 安全隔離
- 無遙測資料收集

## 授權條款

基於 MIT License 開源。

## 聯繫我們

- **GitHub Issues**: [提交問題](https://github.com/e2ec-it/xifan-talkcode-releases/issues)

---

© 2026 E2E Consulting LLC. All rights reserved.
