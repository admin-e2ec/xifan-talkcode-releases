import { describe, it, expect, beforeEach } from 'vitest';
import { VadAudioBuffer } from '../src/helpers/vadAudioBuffer';

describe('VadAudioBuffer', () => {
  let buffer: VadAudioBuffer;

  beforeEach(() => {
    buffer = new VadAudioBuffer(512);
  });

  it('应该添加音频帧', () => {
    const frame = new Float32Array(512).fill(0.5);
    buffer.addFrame(frame, true);

    const audio = buffer.getAudio();
    expect(audio.frames.length).toBe(1);
    expect(audio.segments.length).toBe(1);
    expect(audio.segments[0].isSpeech).toBe(true);
    expect(audio.segments[0].startFrame).toBe(0);
    expect(audio.segments[0].endFrame).toBe(0);
  });

  it('应该合并连续的语音段', () => {
    // 添加 3 帧语音
    for (let i = 0; i < 3; i++) {
      buffer.addFrame(new Float32Array(512).fill(0.5), true);
    }

    const audio = buffer.getAudio();
    expect(audio.frames.length).toBe(3);
    expect(audio.segments.length).toBe(1); // 应该合并为一个段
    expect(audio.segments[0].startFrame).toBe(0);
    expect(audio.segments[0].endFrame).toBe(2);
    expect(audio.segments[0].isSpeech).toBe(true);
  });

  it('应该区分语音段和静音段', () => {
    // 静音 → 语音 → 静音
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0), false);

    const audio = buffer.getAudio();
    expect(audio.frames.length).toBe(4);
    expect(audio.segments.length).toBe(3); // 静音段1 + 语音段 + 静音段2

    expect(audio.segments[0].isSpeech).toBe(false);
    expect(audio.segments[1].isSpeech).toBe(true);
    expect(audio.segments[2].isSpeech).toBe(false);
  });

  it('应该裁剪静音段', () => {
    // 静音 - 语音 - 语音 - 静音
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0), false);

    const trimmed = buffer.getTrimmedAudio(1, 1);

    // 应该保留：1帧前padding + 2帧语音 + 1帧后padding = 4帧
    expect(trimmed.length).toBe(512 * 4);
  });

  it('应该处理没有语音的情况', () => {
    // 只有静音
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0), false);

    const trimmed = buffer.getTrimmedAudio(1, 1);

    // 没有语音，返回空
    expect(trimmed.length).toBe(0);
  });

  it('应该正确处理边界 padding', () => {
    // 2帧静音 + 1帧语音 + 2帧静音
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0), false);

    // 要求 2 帧前后 padding
    const trimmed = buffer.getTrimmedAudio(2, 2);

    // 应该保留：2帧前padding(索引0-1) + 1帧语音(索引2) + 2帧后padding(索引3-4) = 5帧
    expect(trimmed.length).toBe(512 * 5);
  });

  it('应该清空缓冲区', () => {
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.clear();

    const audio = buffer.getAudio();
    expect(audio.frames.length).toBe(0);
    expect(audio.segments.length).toBe(0);
  });

  it('应该正确合并相同类型的段', () => {
    // 语音 → 语音 → 静音 → 静音
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0.5), true);
    buffer.addFrame(new Float32Array(512).fill(0), false);
    buffer.addFrame(new Float32Array(512).fill(0), false);

    const audio = buffer.getAudio();
    expect(audio.segments.length).toBe(2); // 1个语音段 + 1个静音段
    expect(audio.segments[0].isSpeech).toBe(true);
    expect(audio.segments[0].endFrame).toBe(1);
    expect(audio.segments[1].isSpeech).toBe(false);
    expect(audio.segments[1].endFrame).toBe(3);
  });
});
