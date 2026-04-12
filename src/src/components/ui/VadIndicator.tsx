import React from "react";

export interface VadIndicatorProps {
  isSpeechDetected: boolean;
  probability: number;
  className?: string;
}

/**
 * VAD (Voice Activity Detection) 可视化指示器
 * 实时显示语音检测状态和概率
 */
export function VadIndicator({ isSpeechDetected, probability, className = "" }: VadIndicatorProps) {
  const probabilityPercent = Math.round(probability * 100);

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* 状态指示灯 */}
      <div
        className={`w-3 h-3 rounded-full transition-all duration-200 ${
          isSpeechDetected
            ? "bg-green-500 dark:bg-green-400 animate-pulse shadow-lg shadow-green-500/50"
            : "bg-gray-400 dark:bg-gray-600"
        }`}
        aria-label={isSpeechDetected ? "Speech detected" : "Silence"}
      />

      {/* 状态文本 */}
      <div className="flex items-center space-x-1">
        <span className="text-[11px] text-foreground/90 font-medium">
          {isSpeechDetected ? "检测到语音" : "静音"}
        </span>
        <span className="text-[10px] text-muted-foreground/70 font-mono">
          ({probabilityPercent}%)
        </span>
      </div>
    </div>
  );
}

export default VadIndicator;
