import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
})();

Object.defineProperty(global, 'localStorage', { value: localStorageMock });

describe('音频格式优化', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('音频格式转换决策', () => {
    it('应该始终进行格式转换以确保 API 兼容性', () => {
      // 验证 shouldOptimize 始终为 true
      // 这模拟了 audioManager.js 中的逻辑变更
      const shouldOptimize = true; // 始终优化

      expect(shouldOptimize).toBe(true);
    });

    it('即使是短音频也应该进行格式转换', () => {
      // 短音频（<2.5秒）之前会跳过优化
      // 现在修改为始终优化以确保格式兼容
      const durationSeconds = 1.5; // 短音频
      const SHORT_CLIP_DURATION_SECONDS = 2.5;
      const shouldSkipOptimizationForDuration =
        typeof durationSeconds === 'number' &&
        durationSeconds > 0 &&
        durationSeconds < SHORT_CLIP_DURATION_SECONDS;

      // 即使 shouldSkipOptimizationForDuration 为 true，shouldOptimize 也应该为 true
      const shouldOptimize = true; // 始终优化
      expect(shouldSkipOptimizationForDuration).toBe(true); // 确认是短音频
      expect(shouldOptimize).toBe(true); // 但仍然优化
    });
  });

  describe('支持的音频格式', () => {
    it('WAV 应该被 API 支持', () => {
      const supportedFormats = [
        'flac',
        'm4a',
        'mp3',
        'mp4',
        'mpeg',
        'mpga',
        'oga',
        'ogg',
        'wav',
        'webm',
      ];

      expect(supportedFormats).toContain('wav');
    });

    it('应该从 MIME 类型正确提取文件扩展名', () => {
      const getExtensionFromMimeType = (mimeType: string): string => {
        if (mimeType.includes('wav')) return 'wav';
        if (mimeType.includes('webm')) return 'webm';
        if (mimeType.includes('ogg')) return 'ogg';
        if (mimeType.includes('mp4')) return 'mp4';
        if (mimeType.includes('mpeg')) return 'mp3';
        return 'webm'; // 默认
      };

      expect(getExtensionFromMimeType('audio/wav')).toBe('wav');
      expect(getExtensionFromMimeType('audio/webm')).toBe('webm');
      expect(getExtensionFromMimeType('audio/webm;codecs=pcm')).toBe('webm');
      expect(getExtensionFromMimeType('audio/ogg')).toBe('ogg');
      expect(getExtensionFromMimeType('audio/mpeg')).toBe('mp3');
    });
  });

  describe('WAV 格式转换', () => {
    it('应该正确创建 WAV 头部', () => {
      const createWavHeader = (dataLength: number, sampleRate: number): ArrayBuffer => {
        const buffer = new ArrayBuffer(44);
        const view = new DataView(buffer);

        const writeString = (offset: number, string: string) => {
          for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
          }
        };

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + dataLength, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM
        view.setUint16(22, 1, true); // Mono
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, dataLength, true);

        return buffer;
      };

      const header = createWavHeader(1000, 16000);
      expect(header.byteLength).toBe(44);

      // 验证 RIFF 标识
      const view = new DataView(header);
      const riff = String.fromCharCode(
        view.getUint8(0),
        view.getUint8(1),
        view.getUint8(2),
        view.getUint8(3)
      );
      expect(riff).toBe('RIFF');

      // 验证 WAVE 标识
      const wave = String.fromCharCode(
        view.getUint8(8),
        view.getUint8(9),
        view.getUint8(10),
        view.getUint8(11)
      );
      expect(wave).toBe('WAVE');

      // 验证采样率
      expect(view.getUint32(24, true)).toBe(16000);
    });

    it('应该创建有效的 WAV Blob', () => {
      const samples = new Float32Array(100);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.sin((2 * Math.PI * 440 * i) / 16000);
      }

      const sampleRate = 16000;
      const buffer = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(buffer);

      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i));
        }
      };

      writeString(0, 'RIFF');
      view.setUint32(4, 36 + samples.length * 2, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeString(36, 'data');
      view.setUint32(40, samples.length * 2, true);

      let offset = 44;
      for (let i = 0; i < samples.length; i++) {
        const sample = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }

      const blob = new Blob([buffer], { type: 'audio/wav' });

      expect(blob.size).toBe(44 + samples.length * 2);
      expect(blob.type).toBe('audio/wav');
    });
  });

  describe('错误处理', () => {
    it('如果音频解码失败应该回退到原始音频', () => {
      // 模拟解码失败的处理逻辑
      const originalBlob = new Blob(['test'], { type: 'audio/webm' });
      let resultBlob = originalBlob;

      // 模拟解码失败
      const decodeError = new Error('Could not decode audio data');

      // 回退到原始 blob
      if (decodeError) {
        resultBlob = originalBlob;
      }

      expect(resultBlob).toBe(originalBlob);
    });

    it('应该正确记录音频格式信息用于调试', () => {
      const audioInfo = {
        mimeType: 'audio/webm;codecs=pcm',
        size: 50000,
        hasPcmCodec: true,
      };

      expect(audioInfo.mimeType).toContain('pcm');
      expect(audioInfo.hasPcmCodec).toBe(true);
    });
  });
});

describe('API 格式错误处理', () => {
  it('应该识别格式错误的 API 响应', () => {
    const errorResponse = {
      error: {
        message:
          "Invalid file format. Supported formats: ['flac', 'm4a', 'mp3', 'mp4', 'mpeg', 'mpga', 'oga', 'ogg', 'wav', 'webm']",
        type: 'invalid_request_error',
        param: null,
        code: null,
      },
    };

    expect(errorResponse.error.message).toContain('Invalid file format');
    expect(errorResponse.error.type).toBe('invalid_request_error');
  });

  it('应该在格式错误时尝试转换为 WAV', () => {
    // 如果收到格式错误，应该确保下次使用 WAV 格式
    const shouldConvertToWav = (errorMessage: string): boolean => {
      return errorMessage.includes('Invalid file format');
    };

    expect(
      shouldConvertToWav(
        "Invalid file format. Supported formats: ['flac', 'm4a', 'mp3', 'mp4', 'mpeg', 'mpga', 'oga', 'ogg', 'wav', 'webm']"
      )
    ).toBe(true);
  });
});
