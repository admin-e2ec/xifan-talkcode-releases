import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  analyzeTestResult,
  applyOptimizedSettings,
  getOptimizedSettings,
  resetOptimizedSettings,
  type TestResult,
  type AudioSettings,
} from '../utils/calibrationEngine';

describe('calibrationEngine', () => {
  describe('analyzeTestResult', () => {
    it('应该检测音量过低并自动增加增益', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '你好世界',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
        maxVolume: 5, // 音量过低
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'low-volume')).toBe(true);
      expect(optimizedSettings.audioGain).toBeGreaterThan(0);
    });

    it('应该检测关键词识别错误', () => {
      const result: TestResult = {
        referenceText: '创建异步函数',
        recognizedText: '创建一部函数',
        comparison: {
          accuracy: 0.8,
          cer: 0.2,
          editDistance: 2,
          diffs: [],
          keywordMatchRate: 0.67, // 2/3
        },
        timestamp: new Date().toISOString(),
        difficulty: 'intermediate',
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'keyword-mismatch')).toBe(true);
      expect(optimizedSettings.customDictionary).toBeDefined();
    });

    it('应该检测蓝牙设备并跳过音量检查', () => {
      const result: TestResult = {
        referenceText: '你好',
        recognizedText: '你好',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
        maxVolume: 0, // 音量为 0（蓝牙设备特征）
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'bluetooth-volume')).toBe(true);
      expect(optimizedSettings.skipVolumeCheck).toBe(true);
    });

    it('应该检测语速过快', () => {
      const result: TestResult = {
        referenceText: '你好世界编程很有趣我喜欢写代码',
        recognizedText: '你好世界编程很有趣我喜欢写代码',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'intermediate',
        duration: 1.5, // 16 字 / 1.5 秒 = 10.67 字/秒（过快）
      };

      const { suggestions } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'speaking-rate')).toBe(true);
    });

    it('应该检测整体准确率低并启用降噪', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '尼豪世界',
        comparison: {
          accuracy: 0.5,
          cer: 0.5,
          editDistance: 2,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'low-accuracy')).toBe(true);
      expect(optimizedSettings.noiseSuppression).toBe(true);
      expect(optimizedSettings.autoGainControl).toBe(true);
    });

    it('应该检测准确率中等并增加增益', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '你好世',
        comparison: {
          accuracy: 0.75,
          cer: 0.25,
          editDistance: 1,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'medium-accuracy')).toBe(true);
      expect(optimizedSettings.audioGain).toBeGreaterThan(0);
    });

    it('应该识别准确率优秀的情况', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '你好世界',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'excellent-accuracy')).toBe(true);
      const excellentSugg = suggestions.find((s) => s.id === 'excellent-accuracy');
      expect(excellentSugg?.type).toBe('success');
    });

    it('应该检测高字符错误率', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '尼豪',
        comparison: {
          accuracy: 0.5,
          cer: 0.5,
          editDistance: 2,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions } = analyzeTestResult(result);

      expect(suggestions.some((s) => s.id === 'high-cer')).toBe(true);
    });

    it('应该按优先级排序建议', () => {
      const result: TestResult = {
        referenceText: '你好世界',
        recognizedText: '尼豪',
        comparison: {
          accuracy: 0.5,
          cer: 0.5,
          editDistance: 2,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
        maxVolume: 5,
      };

      const { suggestions } = analyzeTestResult(result);

      // 验证按优先级排序
      for (let i = 0; i < suggestions.length - 1; i++) {
        expect(suggestions[i].priority).toBeGreaterThanOrEqual(suggestions[i + 1].priority);
      }
    });

    it('应该合并现有设置和优化设置', () => {
      const existingSettings: AudioSettings = {
        audioGain: 5,
        noiseSuppression: false,
      };

      const result: TestResult = {
        referenceText: '你好',
        recognizedText: '你好',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
        maxVolume: 5,
      };

      const { optimizedSettings } = analyzeTestResult(result, existingSettings);

      // audioGain 应该在原有基础上增加
      expect(optimizedSettings.audioGain).toBeGreaterThan(existingSettings.audioGain!);
    });
  });

  describe('applyOptimizedSettings', () => {
    it('应该保存设置到 localStorage', () => {
      const settings: AudioSettings = {
        audioGain: 3,
        noiseSuppression: true,
      };

      applyOptimizedSettings(settings);

      const saved = localStorage.getItem('optimizedAudioSettings');
      expect(saved).toBeDefined();
      expect(JSON.parse(saved!)).toEqual(settings);
    });

    it('应该合并现有设置', () => {
      // 先保存一些设置
      const initial: AudioSettings = {
        audioGain: 3,
      };
      applyOptimizedSettings(initial);

      // 再保存额外设置
      const additional: AudioSettings = {
        noiseSuppression: true,
      };
      applyOptimizedSettings(additional);

      const saved = localStorage.getItem('optimizedAudioSettings');
      const parsed = JSON.parse(saved!);

      expect(parsed.audioGain).toBe(3);
      expect(parsed.noiseSuppression).toBe(true);
    });
  });

  describe('getOptimizedSettings', () => {
    it('应该返回保存的设置', () => {
      const settings: AudioSettings = {
        audioGain: 3,
        noiseSuppression: true,
      };

      applyOptimizedSettings(settings);
      const retrieved = getOptimizedSettings();

      expect(retrieved).toEqual(settings);
    });

    it('应该返回空对象当没有保存设置时', () => {
      const settings = getOptimizedSettings();
      expect(settings).toEqual({});
    });

    it('应该处理损坏的 JSON 数据', () => {
      localStorage.setItem('optimizedAudioSettings', 'invalid json');
      const settings = getOptimizedSettings();
      expect(settings).toEqual({});
    });
  });

  describe('resetOptimizedSettings', () => {
    it('应该清除保存的设置', () => {
      const settings: AudioSettings = {
        audioGain: 3,
      };

      applyOptimizedSettings(settings);
      expect(localStorage.getItem('optimizedAudioSettings')).toBeDefined();

      resetOptimizedSettings();
      expect(localStorage.getItem('optimizedAudioSettings')).toBeNull();
    });
  });

  describe('边界情况', () => {
    it('应该处理空测试结果', () => {
      const result: TestResult = {
        referenceText: '',
        recognizedText: '',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions } = analyzeTestResult(result);
      expect(suggestions).toBeDefined();
      expect(Array.isArray(suggestions)).toBe(true);
    });

    it('应该处理缺失的可选字段', () => {
      const result: TestResult = {
        referenceText: '你好',
        recognizedText: '你好',
        comparison: {
          accuracy: 1.0,
          cer: 0,
          editDistance: 0,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
        // maxVolume 和 duration 缺失
      };

      const { suggestions, optimizedSettings } = analyzeTestResult(result);
      expect(suggestions).toBeDefined();
      expect(optimizedSettings).toBeDefined();
    });

    it('应该处理极端准确率值', () => {
      const result: TestResult = {
        referenceText: '你好',
        recognizedText: '完全不同的文本',
        comparison: {
          accuracy: 0,
          cer: 1.0,
          editDistance: 10,
          diffs: [],
        },
        timestamp: new Date().toISOString(),
        difficulty: 'basic',
      };

      const { suggestions } = analyzeTestResult(result);
      expect(suggestions.some((s) => s.id === 'low-accuracy')).toBe(true);
    });
  });
});
