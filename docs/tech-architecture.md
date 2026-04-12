# XiFan TalkCode 技术架构文档

> **Technical Architecture Document v1.0**
> 最后更新：2026-02-04

---

## 1. 架构概述

### 1.1 技术栈

```
┌─────────────────────────────────────────┐
│         XiFan TalkCode Stack            │
├─────────────────────────────────────────┤
│ Frontend                                │
│ • React 19                              │
│ • TypeScript 5.x                        │
│ • Tailwind CSS v4                       │
├─────────────────────────────────────────┤
│ Desktop Framework                       │
│ • Electron 36                           │
│ • Node.js 22+                           │
├─────────────────────────────────────────┤
│ STT Engines                             │
│ • Whisper.cpp                           │
│ • Sherpa-ONNX (Parakeet)               │
│ • OpenAI Whisper API                    │
├─────────────────────────────────────────┤
│ AI Services                             │
│ • OpenAI GPT-5/4.1                      │
│ • Anthropic Claude Opus 4.5             │
│ • Google Gemini 2.5                     │
│ • Groq (Fast Inference)                 │
│ • llama.cpp (Local LLM)                 │
├─────────────────────────────────────────┤
│ Database                                │
│ • better-sqlite3                        │
└─────────────────────────────────────────┘
```

### 1.2 系统架构图

```
┌────────────────────────────────────────────────────┐
│                   User Interface                    │
│         (React 19 + Tailwind CSS v4)               │
├────────────────────────────────────────────────────┤
│                Business Logic Layer                 │
│ ┌─────────────┬─────────────┬─────────────────────┐│
│ │  Recording  │   STT       │    AI Service       ││
│ │  Manager    │   Manager   │    Manager          ││
│ └─────────────┴─────────────┴─────────────────────┘│
│ ┌─────────────┬─────────────┬─────────────────────┐│
│ │  Dictionary │  Clipboard  │    Settings         ││
│ │  Manager    │  Manager    │    Manager          ││
│ └─────────────┴─────────────┴─────────────────────┘│
├────────────────────────────────────────────────────┤
│                 Platform Services                   │
│ ┌─────────────┬─────────────┬─────────────────────┐│
│ │  Window     │   Hotkey    │    Database         ││
│ │  Manager    │   Manager   │    Manager          ││
│ └─────────────┴─────────────┴─────────────────────┘│
├────────────────────────────────────────────────────┤
│              STT Engine Layer                       │
│ ┌──────────────┬──────────────┬──────────────────┐ │
│ │ Whisper.cpp  │ Sherpa-ONNX  │   OpenAI API     │ │
│ │   (Local)    │  (Parakeet)  │    (Cloud)       │ │
│ └──────────────┴──────────────┴──────────────────┘ │
├────────────────────────────────────────────────────┤
│                Operating System                     │
│           (macOS / Windows / Linux)                 │
└────────────────────────────────────────────────────┘
```

---

## 2. 核心模块设计

### 2.1 Recording Manager（录音管理器）

#### 职责
- 管理音频输入设备
- 控制录音开始/停止
- 音频数据缓冲和处理
- VAD（语音活动检测）

#### 接口设计
```typescript
interface RecordingManager {
  // 初始化
  initialize(deviceId?: string): Promise<void>;

  // 开始录音
  startRecording(): Promise<void>;

  // 停止录音
  stopRecording(): Promise<AudioBuffer>;

  // 获取可用设备
  getAvailableDevices(): Promise<MediaDeviceInfo[]>;

  // 监听录音状态
  onRecordingStateChange(callback: (state: RecordingState) => void): void;
}

type RecordingState = 'idle' | 'recording' | 'processing';
```

#### 实现要点
```typescript
class RecordingManagerImpl implements RecordingManager {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private vadProcessor: VADProcessor;

  async startRecording(): Promise<void> {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: 16000,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true
      }
    });

    this.mediaRecorder = new MediaRecorder(stream);
    this.mediaRecorder.ondataavailable = (e) => {
      this.audioChunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  // ... 其他方法实现
}
```

### 2.2 STT Manager（语音识别管理器）

#### 职责
- 管理多个 STT 引擎
- 引擎切换和负载均衡
- 统一的转录接口
- 结果后处理

#### 接口设计
```typescript
interface STTManager {
  // 注册引擎
  registerEngine(name: string, engine: STTEngine): void;

  // 切换引擎
  switchEngine(name: string): void;

  // 转录音频
  transcribe(audio: AudioBuffer, options?: TranscribeOptions): Promise<TranscriptionResult>;

  // 获取当前引擎
  getCurrentEngine(): STTEngine;
}

interface STTEngine {
  name: string;
  type: 'local' | 'cloud';
  initialize(): Promise<void>;
  transcribe(audio: AudioBuffer, options?: TranscribeOptions): Promise<string>;
  shutdown(): Promise<void>;
}

interface TranscribeOptions {
  language?: string;
  model?: string;
  temperature?: number;
  prompt?: string;
}

interface TranscriptionResult {
  text: string;
  confidence: number;
  language: string;
  duration: number;
  engine: string;
}
```

#### 引擎实现示例
```typescript
// Whisper 引擎实现
class WhisperEngine implements STTEngine {
  name = 'whisper';
  type = 'local' as const;
  private whisperProcess: ChildProcess | null = null;

  async initialize(): Promise<void> {
    // 启动 whisper.cpp 进程
    const whisperPath = path.join(app.getPath('userData'), 'bin', 'whisper');
    this.whisperProcess = spawn(whisperPath, ['--server']);
  }

  async transcribe(audio: AudioBuffer, options?: TranscribeOptions): Promise<string> {
    // 调用 whisper.cpp API
    const response = await fetch('http://localhost:8080/inference', {
      method: 'POST',
      body: audio,
      headers: {
        'Content-Type': 'audio/wav'
      }
    });

    const result = await response.json();
    return result.text;
  }

  async shutdown(): Promise<void> {
    this.whisperProcess?.kill();
  }
}

// 自定义引擎注册示例
sttManager.registerEngine('my-custom-engine', {
  name: 'my-custom-engine',
  type: 'local',
  async initialize() {
    // 初始化自定义引擎
  },
  async transcribe(audio, options) {
    // 实现转录逻辑
    return 'transcribed text';
  },
  async shutdown() {
    // 清理资源
  }
});
```

### 2.3 Dictionary Manager（词典管理器）

#### 职责
- 管理自定义词典
- 提供上下文建议
- 术语识别和替换
- 同步和备份

#### 接口设计
```typescript
interface DictionaryManager {
  // 添加词条
  addWord(word: DictionaryWord): Promise<void>;

  // 删除词条
  removeWord(wordId: string): Promise<void>;

  // 搜索词条
  searchWords(query: string): Promise<DictionaryWord[]>;

  // 获取建议
  getSuggestions(context: string): Promise<string[]>;

  // 导入/导出
  importDictionary(data: DictionaryWord[]): Promise<void>;
  exportDictionary(): Promise<DictionaryWord[]>;

  // 同步（云端）
  syncToCloud(): Promise<void>;
  syncFromCloud(): Promise<void>;
}

interface DictionaryWord {
  id: string;
  word: string;
  category: 'programming' | 'framework' | 'custom';
  frequency: number;
  context?: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

#### 实现示例
```typescript
class DictionaryManagerImpl implements DictionaryManager {
  private db: Database;
  private cache: Map<string, DictionaryWord> = new Map();

  async addWord(word: DictionaryWord): Promise<void> {
    await this.db.run(
      `INSERT INTO custom_dictionary
       (word, category, frequency, context)
       VALUES (?, ?, ?, ?)`,
      [word.word, word.category, word.frequency, JSON.stringify(word.context)]
    );

    this.cache.set(word.id, word);
  }

  async getSuggestions(context: string): Promise<string[]> {
    // 基于上下文的智能建议
    const words = await this.searchWords(context);
    return words
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10)
      .map(w => w.word);
  }
}
```

### 2.4 AI Service Manager（AI 服务管理器）

#### 职责
- 管理多个 AI 服务提供商
- 统一的 AI 调用接口
- 请求队列和限流
- 缓存和优化

#### 接口设计
```typescript
interface AIServiceManager {
  // 注册服务
  registerService(name: string, service: AIService): void;

  // 处理文本
  processText(text: string, instruction: string): Promise<string>;

  // 获取服务状态
  getServiceStatus(name: string): Promise<ServiceStatus>;
}

interface AIService {
  name: string;
  provider: 'openai' | 'anthropic' | 'gemini' | 'groq' | 'local';

  process(input: AIInput): Promise<AIOutput>;

  checkHealth(): Promise<boolean>;
}

interface AIInput {
  text: string;
  instruction: string;
  context?: string;
  temperature?: number;
}

interface AIOutput {
  result: string;
  model: string;
  tokens: number;
  latency: number;
}
```

---

## 3. 数据流

### 3.1 语音转文本流程

```
┌─────────────┐
│  用户按下   │
│  快捷键     │
└──────┬──────┘
       │
       v
┌─────────────┐
│ Recording   │
│ Manager     │
│ 开始录音    │
└──────┬──────┘
       │
       v
┌─────────────┐
│ Audio Data  │
│ Buffer      │
│ (16kHz PCM) │
└──────┬──────┘
       │
       v
┌─────────────┐
│  用户松开   │
│  快捷键     │
└──────┬──────┘
       │
       v
┌─────────────┐
│ STT Manager │
│ 选择引擎    │
└──────┬──────┘
       │
       v
┌─────────────┐
│ Whisper or  │
│ Parakeet    │
│ 转录        │
└──────┬──────┘
       │
       v
┌─────────────┐
│ Dictionary  │
│ Manager     │
│ 术语替换    │
└──────┬──────┘
       │
       v
┌─────────────┐
│ AI Service  │
│ (可选)      │
│ 文本优化    │
└──────┬──────┘
       │
       v
┌─────────────┐
│ Clipboard   │
│ Manager     │
│ 粘贴文本    │
└──────┬──────┘
       │
       v
┌─────────────┐
│  完成！     │
└─────────────┘
```

### 3.2 AI 增强流程

```
用户语音输入
  ↓
"Hey Assistant, 把这段话改成 JSDoc 格式"
  ↓
STT 转录
  ↓
文本: "把这段话改成 JSDoc 格式
      function add(a, b) { return a + b }"
  ↓
AI Service Manager
  ↓
检测到 "Hey Assistant" 触发词
  ↓
提取指令: "改成 JSDoc 格式"
提取内容: "function add(a, b) { return a + b }"
  ↓
调用 AI Service (GPT/Claude/Gemini)
  ↓
AI 返回:
/**
 * Adds two numbers together
 * @param {number} a - The first number
 * @param {number} b - The second number
 * @returns {number} The sum of a and b
 */
function add(a, b) { return a + b }
  ↓
粘贴到编辑器
```

---

## 4. 性能优化

### 4.1 启动优化

```typescript
// 延迟加载非核心模块
class LazyLoader {
  private modules = new Map<string, Promise<any>>();

  async load(moduleName: string): Promise<any> {
    if (!this.modules.has(moduleName)) {
      this.modules.set(
        moduleName,
        import(`./modules/${moduleName}`)
      );
    }
    return this.modules.get(moduleName);
  }
}

// 预加载常用模块
app.on('ready', async () => {
  // 立即加载
  await Promise.all([
    loadRecordingManager(),
    loadWindowManager(),
    loadHotkeyManager()
  ]);

  // 延迟加载
  setTimeout(() => {
    loadAIServices();
    loadDictionaryManager();
  }, 3000);
});
```

### 4.2 内存优化

```typescript
// 音频数据流式处理
class StreamingAudioProcessor {
  private readonly CHUNK_SIZE = 4096;

  processAudio(audioBuffer: AudioBuffer): AsyncGenerator<Float32Array> {
    return async function* () {
      for (let i = 0; i < audioBuffer.length; i += CHUNK_SIZE) {
        yield audioBuffer.getChannelData(0).slice(i, i + CHUNK_SIZE);
      }
    }();
  }
}

// 结果缓存
class ResultCache {
  private cache = new LRUCache<string, TranscriptionResult>({
    max: 1000,
    ttl: 1000 * 60 * 60 // 1 hour
  });

  set(key: string, value: TranscriptionResult): void {
    this.cache.set(key, value);
  }

  get(key: string): TranscriptionResult | undefined {
    return this.cache.get(key);
  }
}
```

### 4.3 并发控制

```typescript
// 限流器
class RateLimiter {
  private queue: Array<() => Promise<any>> = [];
  private running = 0;
  private readonly maxConcurrent: number;

  constructor(maxConcurrent: number) {
    this.maxConcurrent = maxConcurrent;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.running >= this.maxConcurrent) {
      await new Promise(resolve => this.queue.push(resolve));
    }

    this.running++;
    try {
      return await fn();
    } finally {
      this.running--;
      const next = this.queue.shift();
      if (next) next();
    }
  }
}

// AI 服务限流
const aiLimiter = new RateLimiter(5); // 最多5个并发请求

async function processWithAI(text: string): Promise<string> {
  return aiLimiter.execute(() => aiService.process(text));
}
```

---

## 5. 安全设计

### 5.1 数据隐私

```typescript
// 本地优先策略
class PrivacyManager {
  private readonly LOCAL_ENGINES = ['whisper', 'parakeet'];
  private readonly CLOUD_ENGINES = ['openai-api'];

  async transcribe(audio: AudioBuffer, preferLocal: boolean): Promise<string> {
    if (preferLocal) {
      // 优先使用本地引擎
      for (const engine of this.LOCAL_ENGINES) {
        try {
          return await sttManager.transcribe(audio, { engine });
        } catch (error) {
          console.warn(`Local engine ${engine} failed, trying next...`);
        }
      }
    }

    // 如果本地引擎都失败，或用户选择云端，使用云端引擎
    if (await this.getUserConsent()) {
      return await sttManager.transcribe(audio, {
        engine: this.CLOUD_ENGINES[0]
      });
    }

    throw new Error('All transcription engines failed');
  }

  private async getUserConsent(): Promise<boolean> {
    // 询问用户是否同意使用云端服务
    return dialog.showMessageBox({
      type: 'question',
      buttons: ['Allow', 'Deny'],
      message: 'Use cloud service for transcription?'
    }).then(result => result.response === 0);
  }
}
```

### 5.2 API 密钥管理

```typescript
// 安全存储
import keytar from 'keytar';

class SecureStorage {
  private readonly SERVICE_NAME = 'XiFan TalkCode';

  async setAPIKey(service: string, key: string): Promise<void> {
    await keytar.setPassword(this.SERVICE_NAME, service, key);
  }

  async getAPIKey(service: string): Promise<string | null> {
    return await keytar.getPassword(this.SERVICE_NAME, service);
  }

  async deleteAPIKey(service: string): Promise<boolean> {
    return await keytar.deletePassword(this.SERVICE_NAME, service);
  }
}
```

---

## 6. 部署架构

### 6.1 打包配置

```json
{
  "build": {
    "appId": "com.xifan.talkcode",
    "productName": "XiFan TalkCode",
    "mac": {
      "category": "public.app-category.developer-tools",
      "target": ["dmg", "zip"],
      "hardenedRuntime": true,
      "gatekeeperAssess": false,
      "entitlements": "build/entitlements.mac.plist"
    },
    "win": {
      "target": ["nsis", "portable"],
      "certificateSubjectName": "XiFan AI"
    },
    "linux": {
      "target": ["AppImage", "deb", "rpm"],
      "category": "Development"
    },
    "files": [
      "dist/**/*",
      "resources/**/*",
      "package.json"
    ],
    "extraResources": [
      {
        "from": "resources/bin/${os}",
        "to": "bin",
        "filter": ["**/*"]
      }
    ]
  }
}
```

### 6.2 更新机制

```typescript
import { autoUpdater } from 'electron-updater';

class UpdateManager {
  initialize(): void {
    autoUpdater.checkForUpdatesAndNotify();

    autoUpdater.on('update-available', () => {
      dialog.showMessageBox({
        type: 'info',
        title: 'Update Available',
        message: 'A new version is available. Downloading now...'
      });
    });

    autoUpdater.on('update-downloaded', () => {
      dialog.showMessageBox({
        type: 'info',
        title: 'Update Ready',
        message: 'Install and restart now?',
        buttons: ['Restart', 'Later']
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall();
        }
      });
    });
  }
}
```

---

## 7. 监控和日志

### 7.1 日志系统

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(app.getPath('logs'), 'error.log'),
      level: 'error'
    }),
    new winston.transports.File({
      filename: path.join(app.getPath('logs'), 'combined.log')
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

### 7.2 性能监控

```typescript
class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map();

  startMeasure(name: string): () => void {
    const start = performance.now();

    return () => {
      const duration = performance.now() - start;
      this.recordMetric(name, duration);
    };
  }

  private recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(value);
  }

  getMetrics(name: string): { avg: number; min: number; max: number } {
    const values = this.metrics.get(name) || [];
    return {
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values)
    };
  }
}

// 使用示例
const endMeasure = performanceMonitor.startMeasure('transcription');
await sttManager.transcribe(audio);
endMeasure();
```

---

## 8. 开发环境

### 8.1 开发工具

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "electron:dev": "electron .",
    "electron:build": "electron-builder",
    "lint": "eslint src --ext ts,tsx",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "test": "vitest",
    "test:e2e": "playwright test"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "electron": "^36.0.0",
    "electron-builder": "^24.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.0.0",
    "typescript": "^5.0.0",
    "vite": "^6.0.0",
    "vitest": "^2.0.0"
  }
}
```

### 8.2 调试配置

```.vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Electron: Main",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron",
      "windows": {
        "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron.cmd"
      },
      "args": ["."],
      "outputCapture": "std"
    }
  ]
}
```

---

## 9. 扩展开发

### 9.1 自定义 STT 引擎

```typescript
// 创建自定义引擎
class MyCustomSTTEngine implements STTEngine {
  name = 'my-custom-engine';
  type = 'local' as const;

  async initialize(): Promise<void> {
    // 初始化您的引擎
  }

  async transcribe(audio: AudioBuffer, options?: TranscribeOptions): Promise<string> {
    // 实现转录逻辑
    // 1. 将 AudioBuffer 转换为您的引擎需要的格式
    // 2. 调用您的引擎 API
    // 3. 返回转录文本
    return 'transcribed text';
  }

  async shutdown(): Promise<void> {
    // 清理资源
  }
}

// 注册引擎
app.on('ready', () => {
  const sttManager = new STTManager();
  sttManager.registerEngine('my-custom-engine', new MyCustomSTTEngine());
});
```

### 9.2 插件系统（计划中）

```typescript
// 插件接口
interface TalkCodePlugin {
  name: string;
  version: string;

  onActivate(context: PluginContext): void;
  onDeactivate(): void;
}

interface PluginContext {
  registerCommand(name: string, handler: () => void): void;
  registerSTTEngine(engine: STTEngine): void;
  registerAIService(service: AIService): void;
}

// 插件示例
class MyPlugin implements TalkCodePlugin {
  name = 'my-plugin';
  version = '1.0.0';

  onActivate(context: PluginContext): void {
    context.registerCommand('my-command', () => {
      console.log('Command executed!');
    });
  }

  onDeactivate(): void {
    // 清理
  }
}
```

---

**文档结束**

> 本文档为 XiFan TalkCode 技术架构文档 v1.0
> 最后更新：2026-02-04
> © 2026 XiFan AI
