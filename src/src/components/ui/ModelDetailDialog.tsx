/**
 * ModelDetailDialog - 模型详情对话框
 * 显示单条转录记录的完整模型信息和元数据
 */

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './dialog';
import { useTranslation } from '../../hooks/useTranslation';
import {
  formatModelName,
  formatDateTime,
  formatProcessingTime,
  formatDuration,
  formatVolume,
  getSourceLabel,
} from '../../utils/modelFormatters';

interface TranscriptionMetadata {
  id: number;
  timestamp: string;
  text: string;
  source?: string;
  model?: string;
  language?: string;
  processing_time_ms?: number;
  duration_seconds?: number;
  max_volume?: number;
  agent_processed?: number;
}

interface ModelDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: TranscriptionMetadata | null;
}

/**
 * 详情行组件
 */
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium font-mono">{value}</span>
    </div>
  );
}

export function ModelDetailDialog({
  open,
  onOpenChange,
  item,
}: ModelDetailDialogProps) {
  const { t } = useTranslation();

  if (!item) {
    return null;
  }

  // 提取模型提供商（从 source 推断）
  const provider = item.source?.includes('parakeet')
    ? 'nvidia'
    : item.source === 'local'
    ? 'whisper'
    : item.source === 'openai' || item.source?.includes('openai')
    ? 'openai'
    : item.source === 'groq'
    ? 'groq'
    : 'unknown';

  const formattedModelName = item.model
    ? formatModelName(provider, item.model)
    : 'N/A';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t.modelDetails.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-1 mt-4">
          {/* 来源 */}
          <DetailRow
            label={t.modelDetails.source.local}
            value={getSourceLabel(item.source || 'unknown', t)}
          />

          {/* 模型 */}
          <DetailRow label={t.modelDetails.model} value={formattedModelName} />

          {/* 语言 */}
          <DetailRow
            label={t.modelDetails.language}
            value={item.language || 'auto'}
          />

          {/* 处理时间 */}
          <DetailRow
            label={t.modelDetails.processingTime}
            value={formatProcessingTime(item.processing_time_ms)}
          />

          {/* 音频时长 */}
          <DetailRow
            label={t.modelDetails.duration}
            value={formatDuration(item.duration_seconds)}
          />

          {/* 最大音量 */}
          <DetailRow
            label={t.modelDetails.volume}
            value={formatVolume(item.max_volume)}
          />

          {/* AI 增强 */}
          <DetailRow
            label={t.modelDetails.reasoning}
            value={item.agent_processed ? t.common.yes : t.common.no}
          />

          {/* 时间戳 */}
          <DetailRow
            label={t.modelDetails.timestamp}
            value={formatDateTime(item.timestamp)}
          />
        </div>

        {/* 转录文本预览（可选） */}
        {item.text && (
          <div className="mt-4 p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">
              {t.common.text || 'Text'}:
            </p>
            <p className="text-sm line-clamp-3">{item.text}</p>
          </div>
        )}

        {/* 关闭按钮 */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {t.modelDetails.close}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
