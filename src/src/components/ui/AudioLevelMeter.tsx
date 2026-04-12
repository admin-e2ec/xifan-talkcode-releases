import React from 'react';
import { Progress } from './progress';

interface AudioLevelMeterProps {
  level: number; // 0-100
  isRecording: boolean;
}

/**
 * 音频级别可视化组件
 * 显示实时音量，支持颜色梯度（绿色正常、黄色警告、红色过载）
 */
export const AudioLevelMeter: React.FC<AudioLevelMeterProps> = ({ level, isRecording }) => {
  // 确保 level 在 0-100 范围内
  const normalizedLevel = Math.max(0, Math.min(100, level));

  // 根据音量级别确定颜色
  const getColor = () => {
    if (normalizedLevel < 10) return 'text-muted-foreground'; // 太低
    if (normalizedLevel < 30) return 'text-yellow-500'; // 警告
    if (normalizedLevel < 80) return 'text-green-500'; // 正常
    return 'text-red-500'; // 过载
  };

  // 根据音量级别确定进度条颜色类
  const getProgressColor = () => {
    if (normalizedLevel < 10) return 'bg-muted'; // 太低
    if (normalizedLevel < 30) return 'bg-yellow-500'; // 警告
    if (normalizedLevel < 80) return 'bg-green-500'; // 正常
    return 'bg-red-500'; // 过载
  };

  // 获取状态文本
  const getStatusText = () => {
    if (!isRecording) return '未录音';
    if (normalizedLevel < 10) return '音量过低 - 请靠近麦克风';
    if (normalizedLevel < 30) return '音量较低 - 建议提高音量';
    if (normalizedLevel < 80) return '音量正常 ✓';
    return '音量过高 - 请远离麦克风';
  };

  // 获取状态图标
  const getStatusIcon = () => {
    if (!isRecording) return '🔇';
    if (normalizedLevel < 10) return '🔉';
    if (normalizedLevel < 80) return '🔊';
    return '📢';
  };

  return (
    <div className="space-y-3 p-4 rounded-lg border bg-card">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">音量监测</h4>
        <span className={`text-2xl ${isRecording ? 'animate-pulse' : ''}`}>
          {getStatusIcon()}
        </span>
      </div>

      {/* 进度条 */}
      <div className="space-y-2">
        <div className="relative">
          <Progress value={normalizedLevel} className="h-8" />
          <div
            className="absolute top-0 left-0 h-full rounded-full transition-all duration-150"
            style={{
              width: `${normalizedLevel}%`,
              background: normalizedLevel < 10
                ? '#9ca3af'
                : normalizedLevel < 30
                ? '#eab308'
                : normalizedLevel < 80
                ? '#22c55e'
                : '#ef4444',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-semibold text-white drop-shadow-md">
              {normalizedLevel.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* 刻度标记 */}
        <div className="flex justify-between text-xs text-muted-foreground px-1">
          <span>0%</span>
          <span className="text-yellow-500">30%</span>
          <span className="text-green-500">50%</span>
          <span className="text-red-500">80%</span>
          <span>100%</span>
        </div>
      </div>

      {/* 状态文本 */}
      <div className="flex items-center justify-between text-sm">
        <span className={getColor()}>{getStatusText()}</span>
        {isRecording && (
          <span className="flex items-center gap-1 text-red-500 animate-pulse">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full" />
            录音中
          </span>
        )}
      </div>

      {/* 波形动画（可选，视觉效果） */}
      {isRecording && normalizedLevel > 10 && (
        <div className="flex items-center justify-center gap-1 h-12">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-1 bg-primary/40 rounded-full transition-all duration-150"
              style={{
                height: `${Math.max(
                  10,
                  normalizedLevel *
                    (0.5 + 0.5 * Math.sin((Date.now() / 100 + i) * 0.5))
                )}%`,
                animationDelay: `${i * 50}ms`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AudioLevelMeter;
