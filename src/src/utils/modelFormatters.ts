/**
 * 模型格式化工具函数
 * 用于统一处理模型名称、来源标签等显示格式
 */

import type { BadgeProps } from '../components/ui/badge';

/**
 * 获取模型来源的 Badge 变体
 */
export function getSourceVariant(source: string): BadgeProps['variant'] {
  if (source === 'local' || source === 'local-parakeet') {
    return 'success'; // 绿色 - 本地模型
  }
  if (source === 'openai' || source === 'groq' || source === 'cloud') {
    return 'default'; // 蓝色 - 云端 API
  }
  if (source.includes('fallback')) {
    return 'warning'; // 黄色 - 回退模式
  }
  return 'outline'; // 灰色 - 未知
}

/**
 * 获取模型来源的显示标签
 */
export function getSourceLabel(source: string, t: any): string {
  const labels: Record<string, string> = {
    'local': t.modelDetails?.source.local || '本地',
    'local-parakeet': t.modelDetails?.source.local || '本地',
    'openai': t.modelDetails?.source.cloud || '在线',
    'groq': t.modelDetails?.source.cloud || '在线',
    'cloud': t.modelDetails?.source.cloud || '在线',
    'openai-fallback': t.modelDetails?.source.cloudFallback || '在线(回退)',
    'local-fallback': t.modelDetails?.source.localFallback || '本地(回退)',
  };
  return labels[source] || t.modelDetails?.source.unknown || '未知';
}

/**
 * 格式化模型名称（添加友好显示）
 */
export function formatModelName(provider: string, model: string): string {
  if (!model) return 'N/A';

  // Whisper 模型
  if (provider === 'whisper') {
    const modelMap: Record<string, string> = {
      'tiny': 'Whisper Tiny',
      'base': 'Whisper Base',
      'small': 'Whisper Small',
      'medium': 'Whisper Medium',
      'large': 'Whisper Large',
      'turbo': 'Whisper Turbo',
    };
    return modelMap[model] || `Whisper ${model}`;
  }

  // NVIDIA Parakeet 模型
  if (provider === 'nvidia' || provider === 'local-parakeet') {
    if (model.includes('parakeet')) {
      return 'Parakeet TDT';
    }
    return `Parakeet ${model}`;
  }

  // OpenAI 模型
  if (provider === 'openai') {
    if (model.includes('gpt-4o-mini-transcribe')) {
      return 'GPT-4o Mini';
    }
    if (model.includes('gpt-4o-transcribe')) {
      return 'GPT-4o';
    }
    if (model.includes('whisper')) {
      return 'Whisper (OpenAI)';
    }
    return model;
  }

  // Groq 模型
  if (provider === 'groq') {
    if (model.includes('whisper-large-v3-turbo')) {
      return 'Whisper Large v3 Turbo';
    }
    if (model.includes('whisper-large-v3')) {
      return 'Whisper Large v3';
    }
    return model;
  }

  // 推理模型
  if (model.includes('gpt-5')) {
    return 'GPT-5';
  }
  if (model.includes('claude')) {
    return model.replace('claude-', 'Claude ');
  }
  if (model.includes('gemini')) {
    return model.replace('gemini-', 'Gemini ');
  }

  return model;
}

/**
 * 格式化时间戳为友好格式
 */
export function formatDateTime(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
      return '刚刚';
    }
    if (minutes < 60) {
      return `${minutes}分钟前`;
    }
    if (hours < 24) {
      return `${hours}小时前`;
    }
    if (days < 7) {
      return `${days}天前`;
    }

    // 超过 7 天，显示完整日期
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return timestamp;
  }
}

/**
 * 格式化处理时间
 */
export function formatProcessingTime(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return 'N/A';

  if (ms < 1000) {
    return `${Math.round(ms)}ms`;
  }

  const seconds = (ms / 1000).toFixed(1);
  return `${seconds}s`;
}

/**
 * 格式化音频时长
 */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return 'N/A';

  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
}

/**
 * 格式化音量百分比
 */
export function formatVolume(volume: number | null | undefined): string {
  if (volume === null || volume === undefined) return 'N/A';

  const percentage = Math.round(volume * 100);
  return `${percentage}%`;
}

/**
 * 获取转录策略的显示名称
 */
export function getStrategyLabel(strategy: string, t: any): string {
  const labels: Record<string, string> = {
    'auto': t.transcription?.strategy.auto || '自动选择',
    'local-only': t.transcription?.strategy.localOnly || '仅本地',
    'cloud-only': t.transcription?.strategy.cloudOnly || '仅在线',
  };
  return labels[strategy] || strategy;
}

/**
 * 判断是否为回退模式
 */
export function isFallbackMode(source: string): boolean {
  return source.includes('fallback');
}

/**
 * 导出模型使用日志为 CSV
 */
export function exportModelLogToCsv(transcriptions: any[]): void {
  const headers = [
    'ID',
    'Timestamp',
    'Source',
    'Model',
    'Processing Time (ms)',
    'Duration (s)',
    'Language',
    'Reasoning',
    'Fallback',
  ];

  const rows = transcriptions.map((t) => [
    t.id,
    t.timestamp,
    t.source || 'N/A',
    t.model || 'N/A',
    t.processing_time_ms || 'N/A',
    t.duration_seconds?.toFixed(2) || 'N/A',
    t.language || 'auto',
    t.agent_processed ? 'Yes' : 'No',
    isFallbackMode(t.source || '') ? 'Yes' : 'No',
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  // 触发下载
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `model-usage-log-${Date.now()}.csv`;
  link.click();

  // 清理
  setTimeout(() => URL.revokeObjectURL(link.href), 100);
}
