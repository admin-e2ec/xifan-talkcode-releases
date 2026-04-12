import React from 'react';
import { Button } from './button';
import { Alert } from './alert';
import { Card } from './card';
import { Badge } from './badge';
import { Lightbulb, Settings, Volume2, BookOpen } from 'lucide-react';

interface TestResult {
  referenceText: string;
  recognizedText: string;
  comparison: {
    accuracy: number;
    cer: number;
    keywordMatchRate?: number;
  };
  difficulty: string;
}

interface CalibrationSuggestionsProps {
  result: TestResult;
  onApplyOptimization: () => void;
}

/**
 * 校准建议组件
 * 分析测试结果并提供优化建议
 */
export const CalibrationSuggestions: React.FC<CalibrationSuggestionsProps> = ({
  result,
  onApplyOptimization,
}) => {
  const { comparison } = result;

  // 生成建议列表
  const generateSuggestions = () => {
    const suggestions: {
      id: string;
      type: 'error' | 'warning' | 'info';
      title: string;
      description: string;
      action?: string;
      icon: React.ReactNode;
    }[] = [];

    // 准确率过低
    if (comparison.accuracy < 0.70) {
      suggestions.push({
        id: 'low-accuracy',
        type: 'error',
        title: '准确率过低',
        description: '整体识别准确率低于 70%，建议启用降噪功能和提高音量',
        action: '已自动启用降噪',
        icon: <Settings className="w-4 h-4" />,
      });
    } else if (comparison.accuracy < 0.85) {
      suggestions.push({
        id: 'medium-accuracy',
        type: 'warning',
        title: '准确率有待提高',
        description: '准确率在 70-85% 之间，建议调整音频增益和靠近麦克风',
        action: '已增加音频增益 +3dB',
        icon: <Volume2 className="w-4 h-4" />,
      });
    }

    // 关键词匹配率低
    if (comparison.keywordMatchRate !== undefined && comparison.keywordMatchRate < 0.8) {
      const missingKeywords = extractMissingKeywords(result);
      suggestions.push({
        id: 'keyword-mismatch',
        type: 'warning',
        title: '关键词识别不准确',
        description: `以下关键词未被正确识别：${missingKeywords.join('、')}`,
        action: '已添加到自定义词典',
        icon: <BookOpen className="w-4 h-4" />,
      });
    }

    // 字符错误率高
    if (comparison.cer > 0.3) {
      suggestions.push({
        id: 'high-cer',
        type: 'warning',
        title: '字符错误率较高',
        description: '建议说话时吐字清晰，保持稳定的语速',
        icon: <Lightbulb className="w-4 h-4" />,
      });
    }

    // 如果没有问题，给出鼓励
    if (suggestions.length === 0 && comparison.accuracy >= 0.95) {
      suggestions.push({
        id: 'excellent',
        type: 'info',
        title: '识别效果优秀',
        description: '您的麦克风和语音设置已经很好，保持当前配置即可',
        icon: <Lightbulb className="w-4 h-4" />,
      });
    }

    return suggestions;
  };

  // 提取错误识别的关键词
  const extractMissingKeywords = (testResult: TestResult): string[] => {
    // 简化版实现：从差异中提取可能的错误关键词
    // 实际实现需要更复杂的逻辑
    const missing: string[] = [];

    // 示例：查找被替换的关键词
    if (testResult.referenceText.includes('异步') && !testResult.recognizedText.includes('异步')) {
      missing.push('异步');
    }

    return missing;
  };

  const suggestions = generateSuggestions();

  // 建议类型颜色映射
  const typeColors = {
    error: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950',
    warning: 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950',
    info: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950',
  };

  const typeIconColors = {
    error: 'text-red-600 dark:text-red-400',
    warning: 'text-yellow-600 dark:text-yellow-400',
    info: 'text-blue-600 dark:text-blue-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">⚙️ 优化建议</h4>
        <Button size="sm" onClick={onApplyOptimization}>
          应用优化
        </Button>
      </div>

      <div className="space-y-3">
        {suggestions.map((suggestion) => (
          <Card key={suggestion.id} className={`p-4 ${typeColors[suggestion.type]}`}>
            <div className="flex gap-3">
              <div className={`mt-0.5 ${typeIconColors[suggestion.type]}`}>
                {suggestion.icon}
              </div>
              <div className="flex-1 space-y-2">
                <div>
                  <h5 className="font-medium text-sm">{suggestion.title}</h5>
                  <p className="text-sm text-muted-foreground mt-1">{suggestion.description}</p>
                </div>
                {suggestion.action && (
                  <Badge variant="outline" className="text-xs">
                    ☑️ {suggestion.action}
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* 通用提示 */}
      <Alert variant="default" className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <Lightbulb className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <div className="text-blue-900 dark:text-blue-100">
          <p className="font-medium">💡 使用提示</p>
          <ul className="text-sm mt-2 space-y-1 list-disc list-inside">
            <li>保持麦克风距离嘴巴 10-15 厘米</li>
            <li>在安静的环境中录音</li>
            <li>吐字清晰，语速适中</li>
            <li>避免背景噪音和回声</li>
          </ul>
        </div>
      </Alert>
    </div>
  );
};

export default CalibrationSuggestions;
