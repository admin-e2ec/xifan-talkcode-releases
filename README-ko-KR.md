# XiFan TalkCode - 羲梵 TalkCode

[English](README-en-US.md) | [简体中文](README.md) | [繁體中文](README-zh-HK.md) | [日本語](README-ja-JP.md) | **한국어**

> **AI 음성 코딩 어시스턴트 - 말하듯이 자연스럽게 코딩**

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Early%20Access-blueviolet)
![App Store](https://img.shields.io/badge/App%20Store-Lite%20심사중-informational)

---

## 프로젝트 개요

XiFan TalkCode（羲梵 TalkCode）는 whisper.cpp와 NVIDIA Parakeet을 사용하는 Electron 기반 데스크톱 음성 입력 애플리케이션입니다. 로컬（프라이버시 우선）, 클라우드（OpenAI/Groq API）, 하이브리드 처리 모드를 지원하며, 다수의 AI 제공업체（OpenAI, Anthropic, Google Gemini, Groq, 로컬 GGUF 모델）를 통한 지능형 텍스트 향상 기능을 제공합니다.

## 주요 기능

- **고정밀 음성 인식** - Whisper.cpp + NVIDIA Parakeet, 58개 언어 지원
- **AI 텍스트 향상** - GPT/Claude/Gemini/Groq 통합으로 출력 텍스트 최적화
- **프라이버시 우선** - 100% 로컬 처리 지원, 데이터 업로드 불필요
- **사용자 정의 사전** - 전문 용어, 인명, 브랜드명 인식 정확도 향상
- **에이전트 네이밍** - AI 어시스턴트에 이름을 지정하고 음성 명령 실행
- **크로스 플랫폼** - macOS, Windows, Linux 지원

## 제품 에디션

| 에디션 | 설명 | 상태 |
|--------|------|------|
| **XiFan TalkCode Lite** | 무료, 클라우드 음성 인식 | Apple App Store 심사 중 |
| **XiFan TalkCode** | 풀 버전, 로컬+클라우드, AI 향상 | Early Access |

## 기술 스택

- **데스크톱**: Electron 36 + React 19 + TypeScript
- **음성 인식**: Whisper.cpp + NVIDIA Parakeet (sherpa-onnx) + OpenAI/Groq API
- **AI 추론**: OpenAI, Anthropic, Google Gemini, Groq, 로컬 GGUF (llama.cpp)
- **데이터베이스**: better-sqlite3 로컬 저장소
- **UI**: Tailwind CSS v4 + shadcn/ui
- **빌드 도구**: Vite

## 설치

### XiFan TalkCode Lite (macOS App Store)

Lite 에디션은 Apple App Store에 심사 신청되었습니다. 승인 후 App Store에서 직접 다운로드할 수 있습니다.

### XiFan TalkCode (풀 버전)

#### 소스에서 빌드

```bash
# 리포지토리 클론
git clone https://github.com/e2ec-it/xifan-talkcode-releases.git
cd xifan-talkcode-releases/src

# 의존성 설치
npm install

# Whisper 모델 다운로드 (로컬 음성 인식에 필요)
npm run download:whisper-cpp

# 개발 모드 시작
npm run dev
```

#### 앱 빌드

```bash
# 현재 플랫폼용 패키징 (서명 인증서 불필요)
npm run pack

# 배포용 빌드
npm run build
```

#### 사전 빌드 패키지

[Releases](https://github.com/e2ec-it/xifan-talkcode-releases/releases)에서 다운로드:

| 플랫폼 | 형식 |
|--------|------|
| **macOS (Apple Silicon)** | `.dmg` / `.zip` |
| **macOS (Intel)** | `.dmg` / `.zip` |
| **Windows** | `.exe` (설치 프로그램 + 포터블 버전) |
| **Linux** | `.AppImage` / `.deb` / `.rpm` |

> **macOS 참고**: 풀 버전은 아직 App Store에 출시되지 않았습니다. 첫 실행 시 다음 명령어가 필요할 수 있습니다:
> ```bash
> xattr -cr "/Applications/XiFan TalkCode.app"
> ```

## 시스템 요구 사항

- **Node.js 18+** 및 npm
- **macOS 10.15+**, **Windows 10+**, 또는 **Linux**
- macOS에서 Globe 키를 사용하려면 Xcode 명령줄 도구가 필요: `xcode-select --install`

## 지원 AI 모델

### 클라우드 추론
- **OpenAI**: GPT-5.2, GPT-5 Mini, GPT-4.1 시리즈
- **Anthropic**: Claude Sonnet 4.5, Claude Haiku 4.5, Claude Opus 4.5
- **Google Gemini**: Gemini 3 Pro, Gemini 3 Flash, Gemini 2.5 Flash Lite
- **Groq**: Qwen3 32B, GPT-OSS 120B/20B, LLaMA 3.3 70B

### 로컬 추론
- llama.cpp로 GGUF 모델 실행 (Qwen3, Qwen2.5, LLaMA 3.x, Mistral 등)

### 음성 인식
- **로컬**: Whisper.cpp (tiny ~ large), NVIDIA Parakeet
- **클라우드**: OpenAI Whisper API, Groq Whisper

## 개발

```bash
# 테스트 실행
npm test

# 테스트 실행 (커버리지 포함)
npm run test:run

# 개발 모드 (핫 리로드)
npm run dev
```

## 프라이버시 및 보안

- 100% 로컬 처리 지원 — 음성 데이터가 기기에서 전송되지 않음
- API 키는 SecureCache로 암호화 저장
- Electron Context Isolation 보안 격리
- 텔레메트리 데이터 수집 없음

## 라이선스

MIT License에 따른 오픈 소스입니다.

## 문의

- **GitHub Issues**: [이슈 보고](https://github.com/e2ec-it/xifan-talkcode-releases/issues)

---

© 2026 E2E Consulting LLC. All rights reserved.
