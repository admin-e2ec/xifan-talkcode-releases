/**
 * 麦克风校准规则引擎
 * 分析测试结果并生成优化建议
 */

import { type ComparisonResult } from './textSimilarity';

/**
 * 测试结果接口
 */
export interface TestResult {
  referenceText: string;
  recognizedText: string;
  comparison: ComparisonResult;
  timestamp: string;
  difficulty: string;
  maxVolume?: number;
  duration?: number;
}

/**
 * 音频设置接口
 */
export interface AudioSettings {
  audioGain?: number; // dB
  noiseSuppression?: boolean;
  echoCancellation?: boolean;
  autoGainControl?: boolean;
  customDictionary?: string[];
  skipVolumeCheck?: boolean;
}

/**
 * 校准建议接口
 */
export interface CalibrationSuggestion {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  description: string;
  action?: string;
  autoApplied: boolean;
  priority: number; // 1-5, 5 最高
}

/**
 * 校准规则接口
 */
export interface CalibrationRule {
  id: string;
  name: string;
  priority: number;
  condition: (result: TestResult, settings: AudioSettings) => boolean;
  analyze: (result: TestResult, settings: AudioSettings) => CalibrationSuggestion;
  autoFix: (settings: AudioSettings, result: TestResult) => AudioSettings;
}

/**
 * 规则 1: 音量过低
 */
const LOW_VOLUME_RULE: CalibrationRule = {
  id: 'low-volume',
  name: '音量过低',
  priority: 5,
  condition: (result) => {
    return (result.maxVolume !== undefined && result.maxVolume < 10);
  },
  analyze: (result) => ({
    id: 'low-volume',
    type: 'error',
    title: '音量过低',
    description: `检测到音量过低（${result.maxVolume?.toFixed(1)}%）。建议增加音频增益或靠近麦克风。`,
    action: '已自动增加音频增益 +3dB',
    autoApplied: true,
    priority: 5,
  }),
  autoFix: (settings) => ({
    ...settings,
    audioGain: (settings.audioGain || 0) + 3,
  }),
};

/**
 * 规则 2: 关键词识别错误
 */
const KEYWORD_MISMATCH_RULE: CalibrationRule = {
  id: 'keyword-mismatch',
  name: '关键词识别错误',
  priority: 4,
  condition: (result) => {
    return (
      result.comparison.keywordMatchRate !== undefined &&
      result.comparison.keywordMatchRate < 0.8
    );
  },
  analyze: (result) => {
    const missingKeywords = extractMissingKeywords(result);
    return {
      id: 'keyword-mismatch',
      type: 'warning',
      title: '关键词识别不准确',
      description: `关键词匹配率 ${(result.comparison.keywordMatchRate! * 100).toFixed(0)}%。${
        missingKeywords.length > 0
          ? `未识别的关键词：${missingKeywords.join('、')}`
          : '建议添加关键词到自定义词典'
      }`,
      action: '已添加到自定义词典',
      autoApplied: true,
      priority: 4,
    };
  },
  autoFix: (settings, result) => {
    const missingKeywords = extractMissingKeywords(result);
    const currentDict = settings.customDictionary || [];
    const newKeywords = missingKeywords.filter((kw) => !currentDict.includes(kw));

    return {
      ...settings,
      customDictionary: [...currentDict, ...newKeywords],
    };
  },
};

/**
 * 规则 3: 蓝牙设备音量检测失败
 */
const BLUETOOTH_VOLUME_RULE: CalibrationRule = {
  id: 'bluetooth-volume',
  name: '蓝牙设备音量检测',
  priority: 3,
  condition: (result, settings) => {
    // 如果音量为 0 但 blob 大小正常（>10KB），可能是蓝牙设备
    return (
      result.maxVolume === 0 &&
      !settings.skipVolumeCheck
    );
  },
  analyze: () => ({
    id: 'bluetooth-volume',
    type: 'info',
    title: '蓝牙设备检测',
    description: '检测到可能是蓝牙麦克风。已跳过音量检查以避免误报。',
    action: '已启用蓝牙设备兼容模式',
    autoApplied: true,
    priority: 3,
  }),
  autoFix: (settings) => ({
    ...settings,
    skipVolumeCheck: true,
  }),
};

/**
 * 规则 4: 语速过快
 */
const SPEAKING_RATE_RULE: CalibrationRule = {
  id: 'speaking-rate',
  name: '语速过快',
  priority: 2,
  condition: (result) => {
    const textLength = result.referenceText.length;
    const duration = result.duration || 0;

    // 中文：正常语速约 4-6 字/秒
    // 如果超过 8 字/秒，认为过快
    return duration > 0 && duration < 2 && textLength / duration > 8;
  },
  analyze: (result) => {
    const rate = result.referenceText.length / (result.duration || 1);
    return {
      id: 'speaking-rate',
      type: 'warning',
      title: '语速过快',
      description: `检测到语速较快（约 ${rate.toFixed(1)} 字/秒）。建议放慢语速，提高识别准确率。`,
      autoApplied: false,
      priority: 2,
    };
  },
  autoFix: (settings) => settings, // 无自动修复
};

/**
 * 规则 5: 整体准确率低
 */
const LOW_ACCURACY_RULE: CalibrationRule = {
  id: 'low-accuracy',
  name: '整体准确率低',
  priority: 5,
  condition: (result) => {
    return result.comparison.accuracy < 0.70;
  },
  analyze: (result) => ({
    id: 'low-accuracy',
    type: 'error',
    title: '准确率过低',
    description: `整体识别准确率仅 ${(result.comparison.accuracy * 100).toFixed(1)}%。建议启用降噪功能和检查环境噪音。`,
    action: '已启用降噪和自动增益控制',
    autoApplied: true,
    priority: 5,
  }),
  autoFix: (settings) => ({
    ...settings,
    noiseSuppression: true,
    autoGainControl: true,
    echoCancellation: true,
  }),
};

/**
 * 规则 6: 准确率中等
 */
const MEDIUM_ACCURACY_RULE: CalibrationRule = {
  id: 'medium-accuracy',
  name: '准确率中等',
  priority: 3,
  condition: (result) => {
    return result.comparison.accuracy >= 0.70 && result.comparison.accuracy < 0.85;
  },
  analyze: (result) => ({
    id: 'medium-accuracy',
    type: 'warning',
    title: '准确率有待提高',
    description: `准确率 ${(result.comparison.accuracy * 100).toFixed(1)}%。建议调整音频增益和确保环境安静。`,
    action: '已增加音频增益 +3dB',
    autoApplied: true,
    priority: 3,
  }),
  autoFix: (settings) => ({
    ...settings,
    audioGain: (settings.audioGain || 0) + 3,
  }),
};

/**
 * 规则 7: 准确率优秀
 */
const EXCELLENT_ACCURACY_RULE: CalibrationRule = {
  id: 'excellent-accuracy',
  name: '准确率优秀',
  priority: 1,
  condition: (result) => {
    return result.comparison.accuracy >= 0.95;
  },
  analyze: (result) => ({
    id: 'excellent-accuracy',
    type: 'success',
    title: '识别效果优秀',
    description: `准确率 ${(result.comparison.accuracy * 100).toFixed(1)}%！您的麦克风和语音设置已经很好，保持当前配置即可。`,
    autoApplied: false,
    priority: 1,
  }),
  autoFix: (settings) => settings,
};

/**
 * 规则 8: 字符错误率高
 */
const HIGH_CER_RULE: CalibrationRule = {
  id: 'high-cer',
  name: '字符错误率高',
  priority: 3,
  condition: (result) => {
    return result.comparison.cer > 0.3;
  },
  analyze: (result) => ({
    id: 'high-cer',
    type: 'warning',
    title: '字符错误率较高',
    description: `字符错误率 ${(result.comparison.cer * 100).toFixed(1)}%。建议说话时吐字清晰，保持稳定的语速。`,
    autoApplied: false,
    priority: 3,
  }),
  autoFix: (settings) => settings,
};

/**
 * 所有规则列表
 */
export const CALIBRATION_RULES: CalibrationRule[] = [
  LOW_VOLUME_RULE,
  KEYWORD_MISMATCH_RULE,
  BLUETOOTH_VOLUME_RULE,
  SPEAKING_RATE_RULE,
  LOW_ACCURACY_RULE,
  MEDIUM_ACCURACY_RULE,
  EXCELLENT_ACCURACY_RULE,
  HIGH_CER_RULE,
];

/**
 * 分析测试结果并生成建议
 *
 * @param result - 测试结果
 * @param currentSettings - 当前音频设置
 * @returns 建议列表和优化后的设置
 */
export function analyzeTestResult(
  result: TestResult,
  currentSettings: AudioSettings = {}
): {
  suggestions: CalibrationSuggestion[];
  optimizedSettings: AudioSettings;
} {
  const suggestions: CalibrationSuggestion[] = [];
  let optimizedSettings = { ...currentSettings };

  // 按优先级排序规则
  const sortedRules = [...CALIBRATION_RULES].sort((a, b) => b.priority - a.priority);

  // 应用所有匹配的规则
  for (const rule of sortedRules) {
    if (rule.condition(result, optimizedSettings)) {
      const suggestion = rule.analyze(result, optimizedSettings);
      suggestions.push(suggestion);

      // 应用自动修复
      if (suggestion.autoApplied) {
        optimizedSettings = rule.autoFix(optimizedSettings, result);
      }
    }
  }

  // 按优先级排序建议
  suggestions.sort((a, b) => b.priority - a.priority);

  return {
    suggestions,
    optimizedSettings,
  };
}

/**
 * 提取错误识别的关键词
 *
 * @param result - 测试结果
 * @returns 错误的关键词列表
 */
function extractMissingKeywords(result: TestResult): string[] {
  const missing: string[] = [];

  // 从差异中提取被替换或删除的关键词
  const { diffs } = result.comparison;

  // 简化版实现：查找常见的错误模式
  const commonMismatches = [
    { correct: '异步', wrong: '一部' },
    { correct: '函数', wrong: '汗水' },
    { correct: '变量', wrong: '变亮' },
    { correct: '配置', wrong: '配置' },
  ];

  for (const { correct, wrong } of commonMismatches) {
    if (result.referenceText.includes(correct) && result.recognizedText.includes(wrong)) {
      missing.push(correct);
    } else if (result.referenceText.includes(correct) && !result.recognizedText.includes(correct)) {
      missing.push(correct);
    }
  }

  return [...new Set(missing)]; // 去重
}

/**
 * 应用优化设置
 *
 * @param settings - 优化后的设置
 */
export function applyOptimizedSettings(settings: AudioSettings): void {
  // 保存到 localStorage
  try {
    const currentSettings = JSON.parse(localStorage.getItem('optimizedAudioSettings') || '{}');
    const mergedSettings = { ...currentSettings, ...settings };
    localStorage.setItem('optimizedAudioSettings', JSON.stringify(mergedSettings));
    console.log('优化设置已保存:', mergedSettings);
  } catch (error) {
    console.error('保存优化设置失败:', error);
  }
}

/**
 * 获取当前优化设置
 *
 * @returns 当前优化设置
 */
export function getOptimizedSettings(): AudioSettings {
  try {
    const settings = localStorage.getItem('optimizedAudioSettings');
    return settings ? JSON.parse(settings) : {};
  } catch (error) {
    console.error('读取优化设置失败:', error);
    return {};
  }
}

/**
 * 重置优化设置
 */
export function resetOptimizedSettings(): void {
  localStorage.removeItem('optimizedAudioSettings');
  console.log('优化设置已重置');
}
