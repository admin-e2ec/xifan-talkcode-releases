/**
 * CurrentModelStatus - 当前模型状态显示组件
 * 显示当前使用的转录模型和推理模型
 */

import React from 'react';
import { Badge } from './badge';
import { Sparkles } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useSettings } from '../../hooks/useSettings';
import { formatModelName } from '../../utils/modelFormatters';

export function CurrentModelStatus() {
  const { t } = useTranslation();
  const {
    useLocalWhisper,
    localTranscriptionProvider,
    whisperModel,
    parakeetModel,
    cloudTranscriptionProvider,
    cloudTranscriptionModel,
    useReasoningModel,
    reasoningProvider,
    reasoningModel,
  } = useSettings();

  // 当前转录模型
  const transcriptionMode = useLocalWhisper ? 'local' : 'cloud';
  const currentTranscriptionModel = useLocalWhisper
    ? (localTranscriptionProvider === 'nvidia' ? parakeetModel : whisperModel)
    : cloudTranscriptionModel;

  const transcriptionProviderName = useLocalWhisper
    ? localTranscriptionProvider
    : cloudTranscriptionProvider;

  const transcriptionDisplayName = formatModelName(
    transcriptionProviderName,
    currentTranscriptionModel
  );

  // 推理模型
  const reasoningDisplayName = useReasoningModel && reasoningModel
    ? formatModelName(reasoningProvider, reasoningModel)
    : null;

  return (
    <div className="flex items-center gap-2 mb-3 px-1">
      {/* 转录模型 Badge */}
      <Badge
        variant={transcriptionMode === 'local' ? 'success' : 'default'}
        className="text-xs"
      >
        {transcriptionDisplayName}
      </Badge>

      {/* 推理模型 Badge (如果启用) */}
      {reasoningDisplayName && (
        <Badge variant="secondary" className="text-xs flex items-center gap-1">
          <Sparkles size={12} />
          <span>{reasoningDisplayName}</span>
        </Badge>
      )}
    </div>
  );
}
