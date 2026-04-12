import React from 'react';
import { Button } from './button';
import { Badge } from './badge';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TestTextDisplayProps {
  text: string;
  keywords?: string[];
  description?: string;
  difficulty: 'basic' | 'intermediate' | 'advanced';
  onNext: () => void;
  onPrevious: () => void;
  currentIndex: number;
  totalCount: number;
}

/**
 * 测试文本显示组件
 * 显示要朗读的测试文本，支持关键词高亮和文本切换
 */
export const TestTextDisplay: React.FC<TestTextDisplayProps> = ({
  text,
  keywords = [],
  description,
  difficulty,
  onNext,
  onPrevious,
  currentIndex,
  totalCount,
}) => {
  // 难度级别映射
  const difficultyLabels = {
    basic: '基础',
    intermediate: '中级',
    advanced: '高级',
  };

  const difficultyColors = {
    basic: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    intermediate: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    advanced: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  };

  // 高亮关键词
  const highlightKeywords = (content: string) => {
    if (keywords.length === 0) return content;

    let highlightedText = content;
    const parts: { text: string; isKeyword: boolean }[] = [];

    // 按位置排序关键词以避免重叠
    const keywordPositions: { start: number; end: number; keyword: string }[] = [];
    keywords.forEach((keyword) => {
      let index = highlightedText.indexOf(keyword);
      while (index !== -1) {
        keywordPositions.push({
          start: index,
          end: index + keyword.length,
          keyword,
        });
        index = highlightedText.indexOf(keyword, index + 1);
      }
    });

    // 排序并去重
    keywordPositions.sort((a, b) => a.start - b.start);

    let lastEnd = 0;
    keywordPositions.forEach((pos) => {
      if (pos.start >= lastEnd) {
        // 添加非关键词部分
        if (pos.start > lastEnd) {
          parts.push({
            text: content.slice(lastEnd, pos.start),
            isKeyword: false,
          });
        }
        // 添加关键词部分
        parts.push({
          text: pos.keyword,
          isKeyword: true,
        });
        lastEnd = pos.end;
      }
    });

    // 添加剩余部分
    if (lastEnd < content.length) {
      parts.push({
        text: content.slice(lastEnd),
        isKeyword: false,
      });
    }

    return (
      <>
        {parts.map((part, index) =>
          part.isKeyword ? (
            <span
              key={index}
              className="bg-primary/20 dark:bg-primary/30 px-1 rounded font-semibold"
            >
              {part.text}
            </span>
          ) : (
            <span key={index}>{part.text}</span>
          )
        )}
      </>
    );
  };

  return (
    <div className="space-y-3">
      {/* 标题和难度标签 */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-muted-foreground">📝 请朗读以下文本：</h4>
        <Badge className={difficultyColors[difficulty]}>{difficultyLabels[difficulty]}</Badge>
      </div>

      {/* 测试文本卡片 */}
      <div className="relative">
        <div className="p-6 rounded-lg border-2 border-primary/30 bg-primary/5 dark:bg-primary/10">
          <p className="text-lg leading-relaxed text-center">{highlightKeywords(text)}</p>
        </div>

        {/* 导航按钮 */}
        <div className="absolute -left-2 top-1/2 -translate-y-1/2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrevious}
            disabled={currentIndex === 0}
            className="h-8 w-8 rounded-full"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
        <div className="absolute -right-2 top-1/2 -translate-y-1/2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onNext}
            disabled={currentIndex === totalCount - 1}
            className="h-8 w-8 rounded-full"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* 辅助信息 */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {currentIndex + 1} / {totalCount}
        </span>
        {description && <span className="italic">{description}</span>}
      </div>

      {/* 关键词列表 */}
      {keywords.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          <span className="text-xs text-muted-foreground">关键词：</span>
          {keywords.map((keyword, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {keyword}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default TestTextDisplay;
