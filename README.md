# XiFan TalkCode - 羲梵 TalkCode

[English](README-en-US.md) | **简体中文** | [繁體中文](README-zh-HK.md) | [日本語](README-ja-JP.md) | [한국어](README-ko-KR.md)

> **智能语音编程助手 - 让编程像说话一样自然**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Early%20Access-blueviolet)
![App Store](https://img.shields.io/badge/App%20Store-Lite%20版审核中-informational)

---

## 项目概述

XiFan TalkCode（羲梵 TalkCode）是一款基于 Electron 的桌面语音转文字应用，使用 whisper.cpp 和 NVIDIA Parakeet 进行语音识别。支持本地（隐私优先）、云端（OpenAI/Groq API）和混合处理模式，并集成多家 AI 提供商（OpenAI、Anthropic、Google Gemini、Groq、本地 GGUF 模型）进行智能文本增强。

## 核心特性

- **智能语音识别** - 基于 Whisper.cpp + NVIDIA Parakeet，支持 58 种语言
- **AI 增强处理** - 集成 GPT/Claude/Gemini/Groq，智能优化输出文本
- **隐私优先** - 支持 100% 本地处理，数据不上传
- **自定义词典** - 提高专业术语、人名、品牌名的识别准确率
- **Agent 命名** - 为 AI 助手命名，通过语音下达指令
- **跨平台** - 支持 macOS、Windows、Linux

## 产品版本

| 版本 | 说明 | 状态 |
|------|------|------|
| **XiFan TalkCode Lite** | 免费版，云端语音识别 | Apple App Store 审核中 |
| **XiFan TalkCode** | 完整版，本地+云端处理，AI 增强 | Early Access |

## 技术栈

- **桌面框架**: Electron 36 + React 19 + TypeScript
- **语音识别**: Whisper.cpp + NVIDIA Parakeet (sherpa-onnx) + OpenAI/Groq API
- **AI 推理**: OpenAI、Anthropic、Google Gemini、Groq、本地 GGUF (llama.cpp)
- **数据库**: better-sqlite3 本地存储
- **UI**: Tailwind CSS v4 + shadcn/ui
- **构建工具**: Vite

## 安装使用

### XiFan TalkCode Lite (macOS App Store)

Lite 版已提交 Apple App Store 审核，通过后可直接从 App Store 下载安装。

### XiFan TalkCode（完整版）

#### 从源码构建

```bash
# 克隆仓库
git clone https://github.com/e2ec-it/xifan-talkcode-releases.git
cd xifan-talkcode-releases/src

# 安装依赖
npm install

# 下载 Whisper 模型（本地语音识别需要）
npm run download:whisper-cpp

# 运行开发环境
npm run dev
```

#### 打包应用

```bash
# 打包当前平台（无需签名证书）
npm run pack

# 构建分发版本
npm run build
```

#### 预构建安装包

从 [Releases](https://github.com/e2ec-it/xifan-talkcode-releases/releases) 下载：

| 平台 | 格式 |
|------|------|
| **macOS (Apple Silicon)** | `.dmg` / `.zip` |
| **macOS (Intel)** | `.dmg` / `.zip` |
| **Windows** | `.exe` (安装包 + 便携版) |
| **Linux** | `.AppImage` / `.deb` / `.rpm` |

> **macOS 注意**：完整版暂未上架 App Store，首次打开可能需要运行：
> ```bash
> xattr -cr "/Applications/XiFan TalkCode.app"
> ```

## 系统要求

- **Node.js 18+** 和 npm
- **macOS 10.15+**、**Windows 10+** 或 **Linux**
- macOS 上使用 Globe 键需要 Xcode 命令行工具：`xcode-select --install`

## 支持的 AI 模型

### 云端推理
- **OpenAI**: GPT-5.2, GPT-5 Mini, GPT-4.1 系列
- **Anthropic**: Claude Sonnet 4.5, Claude Haiku 4.5, Claude Opus 4.5
- **Google Gemini**: Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash Lite
- **Groq**: Qwen3 32B, GPT-OSS 120B/20B, LLaMA 3.3 70B

### 本地推理
- 通过 llama.cpp 运行 GGUF 模型（Qwen3、Qwen2.5、LLaMA 3.x、Mistral 等）

### 语音识别
- **本地**: Whisper.cpp (tiny ~ large), NVIDIA Parakeet
- **云端**: OpenAI Whisper API, Groq Whisper

## 项目结构

```
src/
├── main.js                 # Electron 主进程入口
├── preload.js              # 安全 IPC 桥接
├── src/
│   ├── components/         # React UI 组件
│   ├── hooks/              # React Hooks
│   ├── helpers/            # 主进程辅助模块
│   ├── services/           # AI 推理服务
│   ├── config/             # 配置和常量
│   ├── models/             # 模型注册表
│   ├── utils/              # 工具函数
│   └── i18n/               # 国际化翻译
├── resources/              # 平台资源和原生代码
├── scripts/                # 构建和下载脚本
└── tests/                  # 测试文件
```

## 开发

```bash
# 运行测试
npm test

# 运行测试（含覆盖率）
npm run test:run

# 开发模式（热重载）
npm run dev
```

## 隐私与安全

- 支持 100% 本地处理，语音数据不上传云端
- API 密钥通过 SecureCache 加密存储
- Electron Context Isolation 安全隔离
- 无遥测数据收集

## 许可证

基于 MIT License 开源。

## 联系我们

- **GitHub Issues**: [提交问题](https://github.com/e2ec-it/xifan-talkcode-releases/issues)

---

© 2026 E2E Consulting LLC. All rights reserved.
