import { describe, it, expect, beforeEach, vi } from 'vitest';
import { VadProcessor } from '../src/helpers/vadProcessor';

// Mock @xenova/transformers
vi.mock('@xenova/transformers', () => {
  // 创建一个模拟的模型函数
  const mockModelFn = vi.fn(async (input: any) => {
    // 模拟 VAD 推理：静音返回 0，有声音返回 0.8
    const samples = input.input;
    const avgEnergy = samples.reduce((sum: number, val: number) => sum + Math.abs(val), 0) / samples.length;
    const probability = avgEnergy > 0.01 ? 0.8 : 0.05;
    return { data: [probability] };
  });

  return {
    AutoModel: {
      from_pretrained: vi.fn().mockResolvedValue(mockModelFn),
    },
  };
});

describe('VadProcessor', () => {
  let vad: VadProcessor;

  beforeEach(() => {
    vad = new VadProcessor({
      sampleRate: 16000,
      frameSamples: 512,
      positiveSpeechThreshold: 0.5,
      negativeSpeechThreshold: 0.35,
    });
  });

  it('应该成功初始化 VAD 模型', async () => {
    await vad.init();
    expect(vad.isReady()).toBe(true);
  });

  it('应该处理音频帧并返回语音概率', async () => {
    await vad.init();

    // 创建模拟音频帧（512 samples）
    const frame = new Float32Array(512).fill(0.1);
    const probability = await vad.processFrame(frame);

    expect(probability).toBeGreaterThanOrEqual(0);
    expect(probability).toBeLessThanOrEqual(1);
  });

  it('应该检测静音帧（概率接近 0）', async () => {
    await vad.init();

    // 静音帧（全零）
    const silenceFrame = new Float32Array(512).fill(0);
    const probability = await vad.processFrame(silenceFrame);

    expect(probability).toBeLessThan(0.1);
  });

  it('应该触发 speech_start 事件', async () => {
    await vad.init();

    let eventFired = false;
    vad.on('speech_start', () => {
      eventFired = true;
    });

    // 连续发送高能量帧
    for (let i = 0; i < 10; i++) {
      const frame = new Float32Array(512).fill(0.5 + Math.random() * 0.3);
      await vad.processFrame(frame);
    }

    expect(eventFired).toBe(true);
  });

  it('应该在未初始化时抛出错误', async () => {
    const frame = new Float32Array(512).fill(0.1);

    await expect(vad.processFrame(frame)).rejects.toThrow('VAD not initialized');
  });

  it('应该验证音频帧长度', async () => {
    await vad.init();

    // 错误的帧长度
    const wrongFrame = new Float32Array(256);

    await expect(vad.processFrame(wrongFrame)).rejects.toThrow('Expected 512 samples');
  });
});
