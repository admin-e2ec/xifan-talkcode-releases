# XiFan TalkCode - 羲梵 TalkCode

[English](README-en-US.md) | [简体中文](README.md) | [繁體中文](README-zh-HK.md) | **日本語** | [한국어](README-ko-KR.md)

> **AI音声コーディングアシスタント - 話すように自然にコーディング**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Early%20Access-blueviolet)
![App Store](https://img.shields.io/badge/App%20Store-Lite%20審査中-informational)

---

## プロジェクト概要

XiFan TalkCode（羲梵 TalkCode）は、whisper.cpp と NVIDIA Parakeet を使用した Electron ベースのデスクトップ音声入力アプリケーションです。ローカル（プライバシー優先）、クラウド（OpenAI/Groq API）、ハイブリッド処理モードに対応し、複数の AI プロバイダー（OpenAI、Anthropic、Google Gemini、Groq、ローカル GGUF モデル）による高度なテキスト処理機能を搭載しています。

## 主な機能

- **高精度音声認識** - Whisper.cpp + NVIDIA Parakeet、58言語に対応
- **AI テキスト強化** - GPT/Claude/Gemini/Groq 統合による出力テキストの最適化
- **プライバシー優先** - 100% ローカル処理対応、データのアップロード不要
- **カスタム辞書** - 専門用語、人名、ブランド名の認識精度を向上
- **エージェント命名** - AI アシスタントに名前を付けて音声コマンドを実行
- **クロスプラットフォーム** - macOS、Windows、Linux に対応

## 製品エディション

| エディション | 説明 | ステータス |
|-------------|------|-----------|
| **XiFan TalkCode Lite** | 無料版、クラウド音声認識 | Apple App Store 審査中 |
| **XiFan TalkCode** | フル版、ローカル+クラウド、AI 強化 | Early Access |

## 技術スタック

- **デスクトップ**: Electron 36 + React 19 + TypeScript
- **音声認識**: Whisper.cpp + NVIDIA Parakeet (sherpa-onnx) + OpenAI/Groq API
- **AI 推論**: OpenAI、Anthropic、Google Gemini、Groq、ローカル GGUF (llama.cpp)
- **データベース**: better-sqlite3 ローカルストレージ
- **UI**: Tailwind CSS v4 + shadcn/ui
- **ビルドツール**: Vite

## インストール

### XiFan TalkCode Lite (macOS App Store)

Lite 版は Apple App Store に審査申請済みです。承認後、App Store から直接ダウンロードできます。

### XiFan TalkCode（フル版）

#### ソースからビルド

```bash
# リポジトリをクローン
git clone https://github.com/e2ec-it/xifan-talkcode-releases.git
cd xifan-talkcode-releases/src

# 依存関係をインストール
npm install

# Whisper モデルをダウンロード（ローカル音声認識に必要）
npm run download:whisper-cpp

# 開発モードで起動
npm run dev
```

#### アプリのビルド

```bash
# 現在のプラットフォーム用にパッケージ化（署名証明書不要）
npm run pack

# 配布版をビルド
npm run build
```

#### ビルド済みパッケージ

[Releases](https://github.com/e2ec-it/xifan-talkcode-releases/releases) からダウンロード：

| プラットフォーム | フォーマット |
|----------------|------------|
| **macOS (Apple Silicon)** | `.dmg` / `.zip` |
| **macOS (Intel)** | `.dmg` / `.zip` |
| **Windows** | `.exe`（インストーラー + ポータブル版） |
| **Linux** | `.AppImage` / `.deb` / `.rpm` |

> **macOS の注意**：フル版はまだ App Store に公開されていません。初回起動時に以下のコマンドが必要な場合があります：
> ```bash
> xattr -cr "/Applications/XiFan TalkCode.app"
> ```

## システム要件

- **Node.js 18+** と npm
- **macOS 10.15+**、**Windows 10+**、または **Linux**
- macOS で Globe キーを使用するには Xcode コマンドラインツールが必要：`xcode-select --install`

## 対応 AI モデル

### クラウド推論
- **OpenAI**: GPT-5.2, GPT-5 Mini, GPT-4.1 シリーズ
- **Anthropic**: Claude Sonnet 4.5, Claude Haiku 4.5, Claude Opus 4.5
- **Google Gemini**: Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash Lite
- **Groq**: Qwen3 32B, GPT-OSS 120B/20B, LLaMA 3.3 70B

### ローカル推論
- llama.cpp で GGUF モデルを実行（Qwen3、Qwen2.5、LLaMA 3.x、Mistral など）

### 音声認識
- **ローカル**: Whisper.cpp (tiny ~ large), NVIDIA Parakeet
- **クラウド**: OpenAI Whisper API, Groq Whisper

## 開発

```bash
# テスト実行
npm test

# テスト実行（カバレッジ付き）
npm run test:run

# 開発モード（ホットリロード）
npm run dev
```

## プライバシーとセキュリティ

- 100% ローカル処理対応 — 音声データはデバイスから送信されません
- API キーは SecureCache で暗号化保存
- Electron Context Isolation によるセキュリティ分離
- テレメトリデータの収集なし

## ライセンス

MIT License に基づくオープンソースです。

## お問い合わせ

- **GitHub Issues**: [問題を報告](https://github.com/e2ec-it/xifan-talkcode-releases/issues)

---

© 2026 E2E Consulting LLC. All rights reserved.
