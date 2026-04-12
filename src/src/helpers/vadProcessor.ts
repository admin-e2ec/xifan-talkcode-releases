import { AutoModel } from '@xenova/transformers';

export interface VadConfig {
  sampleRate: number;
  frameSamples: number;
  positiveSpeechThreshold: number;
  negativeSpeechThreshold: number;
  preSpeechPadFrames?: number;
  redemptionFrames?: number;
}

export interface VadEvent {
  type: 'speech_start' | 'speech_end' | 'speech_frame';
  timestamp: number;
  probability: number;
  audioData?: Float32Array;
}

export class VadProcessor {
  private config: VadConfig;
  private model: any = null;
  private ready: boolean = false;
  private eventListeners: Map<string, Function[]> = new Map();
  private speechState: 'silence' | 'speech' = 'silence';
  private consecutiveSpeechFrames: number = 0;
  private consecutiveSilenceFrames: number = 0;

  constructor(config: VadConfig) {
    this.config = {
      preSpeechPadFrames: 10,
      redemptionFrames: 5,
      ...config,
    };
  }

  async init(): Promise<void> {
    if (this.ready) return;

    try {
      // 使用 @xenova/transformers 加载 Silero-VAD 模型
      // 模型会自动从 HuggingFace 下载并缓存
      this.model = await AutoModel.from_pretrained('onnx-community/silero-vad', {
        device: 'cpu',
        dtype: 'fp32',
      });

      this.ready = true;
    } catch (error: any) {
      throw new Error(`Failed to initialize VAD model: ${error.message}`);
    }
  }

  isReady(): boolean {
    return this.ready;
  }

  async processFrame(audioFrame: Float32Array): Promise<number> {
    if (!this.ready) {
      throw new Error('VAD not initialized. Call init() first.');
    }

    if (audioFrame.length !== this.config.frameSamples) {
      throw new Error(
        `Expected ${this.config.frameSamples} samples, got ${audioFrame.length}`
      );
    }

    // 运行 VAD 模型推理
    const probability = await this._runInference(audioFrame);

    // 状态机：检测语音开始/结束
    this._updateSpeechState(probability);

    return probability;
  }

  private async _runInference(frame: Float32Array): Promise<number> {
    // Silero-VAD 输入格式: [1, samples]
    const input = {
      input: frame,
      sr: this.config.sampleRate,
    };

    const output = await this.model(input);

    // 输出是语音概率（0-1）
    return output.data[0];
  }

  private _updateSpeechState(probability: number): void {
    const { positiveSpeechThreshold, negativeSpeechThreshold, redemptionFrames } =
      this.config;

    if (probability >= positiveSpeechThreshold) {
      this.consecutiveSpeechFrames++;
      this.consecutiveSilenceFrames = 0;

      if (this.speechState === 'silence' && this.consecutiveSpeechFrames >= 2) {
        this.speechState = 'speech';
        this._emit('speech_start', {
          type: 'speech_start',
          timestamp: Date.now(),
          probability,
        });
      }
    } else if (probability < negativeSpeechThreshold) {
      this.consecutiveSilenceFrames++;
      this.consecutiveSpeechFrames = 0;

      if (
        this.speechState === 'speech' &&
        this.consecutiveSilenceFrames >= redemptionFrames!
      ) {
        this.speechState = 'silence';
        this._emit('speech_end', {
          type: 'speech_end',
          timestamp: Date.now(),
          probability,
        });
      }
    }
  }

  on(
    event: 'speech_start' | 'speech_end',
    callback: (event: VadEvent) => void
  ): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  private _emit(event: string, data: VadEvent): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => callback(data));
    }
  }

  dispose(): void {
    this.model = null;
    this.ready = false;
    this.eventListeners.clear();
  }
}
