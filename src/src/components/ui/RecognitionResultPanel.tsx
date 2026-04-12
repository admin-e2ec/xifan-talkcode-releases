import React from 'react';
import { Badge } from './badge';
import { Alert } from './alert';
import { type ComparisonResult } from '../../utils/textSimilarity';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

interface RecognitionResultPanelProps {
  referenceText: string;
  recognizedText: string;
  comparison: ComparisonResult;
  targetAccuracy: number;
}

/**
 * 识别结果显示组件
 * 对比参考文本和识别结果，显示差异高亮和准确率
 */
export const RecognitionResultPanel: React.FC<RecognitionResultPanelProps> = ({
  referenceText,
  recognizedText,
  comparison,
  targetAccuracy,
}) => {
  const { accuracy, cer, editDistance, diffs, keywordMatchRate } = comparison;

  // 准确率等级
  const getAccuracyGrade = () => {
    if (accuracy >= 0.95) return 'excellent';
    if (accuracy >= 0.85) return 'good';
    if (accuracy >= 0.70) return 'fair';
    return 'poor';
  };

  const grade = getAccuracyGrade();

  // 等级颜色
  const gradeColors = {
    excellent: 'text-green-600 dark:text-green-400',
    good: 'text-blue-600 dark:text-blue-400',
    fair: 'text-yellow-600 dark:text-yellow-400',
    poor: 'text-red-600 dark:text-red-400',
  };

  // 等级图标
  const gradeIcons = {
    excellent: <CheckCircle2 className="w-5 h-5" />,
    good: <CheckCircle2 className="w-5 h-5" />,
    fair: <AlertTriangle className="w-5 h-5" />,
    poor: <XCircle className="w-5 h-5" />,
  };

  // 等级文本
  const gradeTexts = {
    excellent: '优秀',
    good: '良好',
    fair: '一般',
    poor: '较差',
  };

  // 是否达到目标
  const isTargetMet = accuracy >= targetAccuracy;

  // 渲染带差异高亮的文本
  const renderDiffText = () => {
    return (
      <div className="space-y-4">
        {/* 参考文本 */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">参考文本：</p>
          <div className="p-3 rounded-md bg-muted/30 font-mono text-sm">
            {referenceText}
          </div>
        </div>

        {/* 识别文本（带差异高亮） */}
        <div>
          <p className="text-xs text-muted-foreground mb-1">识别结果：</p>
          <div className="p-3 rounded-md bg-muted/30 font-mono text-sm leading-relaxed">
            {diffs.map((diff, index) => {
              if (diff.type === 'equal') {
                return <span key={index}>{diff.referenceChar}</span>;
              }
              if (diff.type === 'delete') {
                return (
                  <span
                    key={index}
                    className="bg-red-200 dark:bg-red-900 text-red-900 dark:text-red-200 line-through"
                  >
                    {diff.referenceChar}
                  </span>
                );
              }
              if (diff.type === 'insert') {
                return (
                  <span
                    key={index}
                    className="bg-green-200 dark:bg-green-900 text-green-900 dark:text-green-200"
                  >
                    {diff.hypothesisChar}
                  </span>
                );
              }
              if (diff.type === 'replace') {
                return (
                  <span key={index}>
                    <span className="bg-red-200 dark:bg-red-900 text-red-900 dark:text-red-200 line-through">
                      {diff.referenceChar}
                    </span>
                    <span className="bg-yellow-200 dark:bg-yellow-900 text-yellow-900 dark:text-yellow-200">
                      {diff.hypothesisChar}
                    </span>
                  </span>
                );
              }
              return null;
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 准确率标题 */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">✅ 识别结果</h4>
        <div className={`flex items-center gap-2 ${gradeColors[grade]}`}>
          {gradeIcons[grade]}
          <span className="text-lg font-bold">{(accuracy * 100).toFixed(1)}%</span>
        </div>
      </div>

      {/* 目标达成状态 */}
      {isTargetMet ? (
        <Alert variant="default" className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
          <p className="text-green-900 dark:text-green-100">
            🎉 太棒了！准确率已达到目标 ({(targetAccuracy * 100).toFixed(0)}%)
          </p>
        </Alert>
      ) : (
        <Alert variant="default" className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
          <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          <p className="text-yellow-900 dark:text-yellow-100">
            需要改进 - 目标准确率：{(targetAccuracy * 100).toFixed(0)}%，当前：
            {(accuracy * 100).toFixed(1)}%
          </p>
        </Alert>
      )}

      {/* 指标卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg border bg-card text-center">
          <p className="text-xs text-muted-foreground mb-1">准确率</p>
          <p className={`text-xl font-bold ${gradeColors[grade]}`}>
            {(accuracy * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">{gradeTexts[grade]}</p>
        </div>

        <div className="p-3 rounded-lg border bg-card text-center">
          <p className="text-xs text-muted-foreground mb-1">字符错误率</p>
          <p className="text-xl font-bold">{(cer * 100).toFixed(1)}%</p>
          <p className="text-xs text-muted-foreground mt-1">CER</p>
        </div>

        <div className="p-3 rounded-lg border bg-card text-center">
          <p className="text-xs text-muted-foreground mb-1">编辑距离</p>
          <p className="text-xl font-bold">{editDistance}</p>
          <p className="text-xs text-muted-foreground mt-1">字符数</p>
        </div>
      </div>

      {/* 关键词匹配率 */}
      {keywordMatchRate !== undefined && (
        <div className="p-3 rounded-lg border bg-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">关键词匹配率</span>
            <Badge
              variant={keywordMatchRate >= 0.8 ? 'success' : keywordMatchRate >= 0.6 ? 'default' : 'destructive'}
            >
              {(keywordMatchRate * 100).toFixed(0)}%
            </Badge>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                keywordMatchRate >= 0.8
                  ? 'bg-green-500'
                  : keywordMatchRate >= 0.6
                  ? 'bg-yellow-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${keywordMatchRate * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 差异对比 */}
      {renderDiffText()}

      {/* 差异统计 */}
      <div className="flex flex-wrap gap-2 text-xs">
        <Badge variant="outline">
          <span className="text-green-600 dark:text-green-400">+</span> 插入：
          {diffs.filter((d) => d.type === 'insert').length}
        </Badge>
        <Badge variant="outline">
          <span className="text-red-600 dark:text-red-400">-</span> 删除：
          {diffs.filter((d) => d.type === 'delete').length}
        </Badge>
        <Badge variant="outline">
          <span className="text-yellow-600 dark:text-yellow-400">~</span> 替换：
          {diffs.filter((d) => d.type === 'replace').length}
        </Badge>
      </div>
    </div>
  );
};

export default RecognitionResultPanel;
