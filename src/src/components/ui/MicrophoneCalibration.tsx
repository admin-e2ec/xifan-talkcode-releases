import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card } from './card';
import { Button } from './button';
import { Badge } from './badge';
import { Alert } from './alert';
import TestTextDisplay from './TestTextDisplay';
import AudioLevelMeter from './AudioLevelMeter';
import RecognitionResultPanel from './RecognitionResultPanel';
import CalibrationSuggestions from './CalibrationSuggestions';
import { compareTexts, type ComparisonResult } from '../../utils/textSimilarity';
import testTextsZh from '../../tests/fixtures/mic-calibration-texts-zh.json';
import AudioManager from '../../helpers/audioManager';

/**
 * 测试难度级别
 */
type DifficultyLevel = 'basic' | 'intermediate' | 'advanced';

/**
 * 测试文本项
 */
interface TestTextItem {
  id: string;
  text: string;
  keywords: string[];
  targetAccuracy: number;
  description?: string;
}

/**
 * 测试状态
 */
type TestState = 'idle' | 'recording' | 'processing' | 'completed' | 'error';

/**
 * 测试结果
 */
interface TestResult {
  referenceText: string;
  recognizedText: string;
  comparison: ComparisonResult;
  timestamp: string;
  difficulty: DifficultyLevel;
}

/**
 * 麦克风测试与校准组件
 */
export const MicrophoneCalibration: React.FC = () => {
  // 状态管理
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('basic');
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [testState, setTestState] = useState<TestState>('idle');
  const [audioLevel, setAudioLevel] = useState(0);
  const [recognizedText, setRecognizedText] = useState('');
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [testHistory, setTestHistory] = useState<TestResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // AudioManager 实例
  const audioManagerRef = useRef<AudioManager | null>(null);
  const currentTestRef = useRef<TestTextItem | null>(null);

  // 获取当前测试文本列表
  const getTestTexts = (): TestTextItem[] => {
    return testTextsZh[difficulty] as TestTextItem[];
  };

  // 获取当前测试文本
  const currentTest = getTestTexts()[currentTestIndex];

  // 切换难度级别
  const handleDifficultyChange = (newDifficulty: DifficultyLevel) => {
    setDifficulty(newDifficulty);
    setCurrentTestIndex(0);
    setTestResult(null);
    setRecognizedText('');
    setError(null);
  };

  // 切换测试文本
  const handleNextTest = () => {
    const texts = getTestTexts();
    setCurrentTestIndex((prev) => (prev + 1) % texts.length);
    setTestResult(null);
    setRecognizedText('');
    setError(null);
  };

  const handlePreviousTest = () => {
    const texts = getTestTexts();
    setCurrentTestIndex((prev) => (prev - 1 + texts.length) % texts.length);
    setTestResult(null);
    setRecognizedText('');
    setError(null);
  };

  // 处理转录完成回调
  const handleTranscriptionComplete = useCallback(
    (result: { text?: string; success?: boolean }) => {
      if (result.text) {
        handleRecognitionComplete(result.text);
      } else {
        setError('转录未返回文本结果');
        setTestState('error');
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [difficulty] // 依赖 difficulty 因为 handleRecognitionComplete 使用它
  );

  // 处理状态变化回调
  const handleAudioStateChange = useCallback(
    (state: { isRecording: boolean; isProcessing: boolean }) => {
      if (state.isRecording) {
        setTestState('recording');
      } else if (state.isProcessing) {
        setTestState('processing');
      } else if (testState === 'processing' || testState === 'recording') {
        // 只有从处理/录音状态变为空闲时才重置
        // 注意：完成回调会设置 'completed' 状态
      }
    },
    [testState]
  );

  // 处理错误回调
  const handleAudioError = useCallback(
    (err: { title?: string; description?: string }) => {
      setError(err.description || err.title || '录音过程中发生错误');
      setTestState('error');
    },
    []
  );

  // 初始化 AudioManager
  useEffect(() => {
    if (!audioManagerRef.current) {
      audioManagerRef.current = new AudioManager();
    }

    const manager = audioManagerRef.current;
    manager.setCallbacks({
      onStateChange: handleAudioStateChange,
      onError: handleAudioError,
      onTranscriptionComplete: handleTranscriptionComplete,
    });

    return () => {
      if (audioManagerRef.current) {
        audioManagerRef.current.cleanup();
      }
    };
  }, [handleAudioStateChange, handleAudioError, handleTranscriptionComplete]);

  // 更新当前测试引用（用于回调中访问）
  useEffect(() => {
    currentTestRef.current = currentTest;
  }, [currentTest]);

  // 开始录音
  const handleStartRecording = async () => {
    try {
      setTestState('recording');
      setError(null);

      if (!audioManagerRef.current) {
        audioManagerRef.current = new AudioManager();
        audioManagerRef.current.setCallbacks({
          onStateChange: handleAudioStateChange,
          onError: handleAudioError,
          onTranscriptionComplete: handleTranscriptionComplete,
        });
      }

      const success = await audioManagerRef.current.startRecording();
      if (!success) {
        setError('无法启动录音，请检查麦克风权限');
        setTestState('error');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '录音失败');
      setTestState('error');
    }
  };

  // 停止录音
  const handleStopRecording = async () => {
    try {
      if (!audioManagerRef.current) {
        setError('录音管理器未初始化');
        setTestState('error');
        return;
      }

      // 停止录音会触发转录处理
      const stopped = audioManagerRef.current.stopRecording();
      if (!stopped) {
        setError('录音已停止或未在录音中');
        setTestState('error');
      }
      // 状态会通过回调更新为 'processing'
    } catch (err) {
      setError(err instanceof Error ? err.message : '停止录音失败');
      setTestState('error');
    }
  };

  // 处理识别完成
  const handleRecognitionComplete = (text: string) => {
    // 使用 ref 获取当前测试（避免闭包问题）
    const test = currentTestRef.current || currentTest;

    setRecognizedText(text);

    // 计算准确率
    const comparison = compareTexts(test.text, text, test.keywords);

    const result: TestResult = {
      referenceText: test.text,
      recognizedText: text,
      comparison,
      timestamp: new Date().toISOString(),
      difficulty,
    };

    setTestResult(result);
    setTestState('completed');

    // 添加到历史记录（最多保留 10 条）
    setTestHistory((prev) => [result, ...prev].slice(0, 10));
  };

  // 重新测试
  const handleRetry = () => {
    setTestResult(null);
    setRecognizedText('');
    setTestState('idle');
    setError(null);
  };

  // 应用优化建议
  const handleApplyOptimization = () => {
    // TODO: 应用优化参数到 audioManager
    console.log('应用优化参数...');
    handleRetry();
  };

  // 保存设置
  const handleSaveSettings = () => {
    // TODO: 保存到 localStorage
    localStorage.setItem('calibrationResults', JSON.stringify(testResult));
    localStorage.setItem('calibrationHistory', JSON.stringify(testHistory));
    console.log('设置已保存');
  };

  return (
    <div className="space-y-4">
      {/* 标题和难度选择 */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">🎤 麦克风测试与校准</h3>
          <p className="text-sm text-muted-foreground">
            测试您的麦克风并优化语音识别准确率
          </p>
        </div>

        {/* 难度选择 */}
        <div className="flex gap-2">
          <Button
            variant={difficulty === 'basic' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleDifficultyChange('basic')}
          >
            基础
          </Button>
          <Button
            variant={difficulty === 'intermediate' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleDifficultyChange('intermediate')}
          >
            中级
          </Button>
          <Button
            variant={difficulty === 'advanced' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleDifficultyChange('advanced')}
          >
            高级
          </Button>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <Alert variant="destructive">
          <p>{error}</p>
        </Alert>
      )}

      {/* 主测试区域 */}
      <Card className="p-6 space-y-6">
        {/* 测试文本显示 */}
        <TestTextDisplay
          text={currentTest.text}
          keywords={currentTest.keywords}
          description={currentTest.description}
          difficulty={difficulty}
          onNext={handleNextTest}
          onPrevious={handlePreviousTest}
          currentIndex={currentTestIndex}
          totalCount={getTestTexts().length}
        />

        {/* 音量计 */}
        {testState === 'recording' && (
          <AudioLevelMeter level={audioLevel} isRecording={true} />
        )}

        {/* 录音控制按钮 */}
        <div className="flex justify-center gap-3">
          {testState === 'idle' && (
            <Button onClick={handleStartRecording} size="lg" className="min-w-[140px]">
              🎙️ 开始录音
            </Button>
          )}

          {testState === 'recording' && (
            <Button
              onClick={handleStopRecording}
              variant="destructive"
              size="lg"
              className="min-w-[140px]"
            >
              ⏸️ 停止录音
            </Button>
          )}

          {testState === 'processing' && (
            <Button disabled size="lg" className="min-w-[140px]">
              ⏳ 识别中...
            </Button>
          )}

          {testState === 'completed' && (
            <Button onClick={handleRetry} variant="outline" size="lg">
              🔄 重新测试
            </Button>
          )}
        </div>

        {/* 识别结果 */}
        {testResult && (
          <RecognitionResultPanel
            referenceText={testResult.referenceText}
            recognizedText={testResult.recognizedText}
            comparison={testResult.comparison}
            targetAccuracy={currentTest.targetAccuracy}
          />
        )}

        {/* 优化建议 */}
        {testResult && testResult.comparison.accuracy < 0.95 && (
          <CalibrationSuggestions
            result={testResult}
            onApplyOptimization={handleApplyOptimization}
          />
        )}

        {/* 操作按钮 */}
        {testResult && (
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleRetry}>
              ✏️ 重新测试
            </Button>
            <Button onClick={handleSaveSettings}>💾 保存设置</Button>
          </div>
        )}
      </Card>

      {/* 测试历史 */}
      {testHistory.length > 0 && (
        <Card className="p-4">
          <h4 className="text-sm font-semibold mb-3">测试历史（最近 {testHistory.length} 次）</h4>
          <div className="space-y-2">
            {testHistory.slice(0, 5).map((result, index) => (
              <div
                key={index}
                className="flex items-center justify-between text-sm py-2 px-3 rounded-md bg-muted/50"
              >
                <span className="text-muted-foreground">
                  {index + 1}. {result.difficulty.charAt(0).toUpperCase() + result.difficulty.slice(1)} - {result.referenceText.slice(0, 20)}...
                </span>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      result.comparison.accuracy >= 0.95
                        ? 'success'
                        : result.comparison.accuracy >= 0.85
                        ? 'default'
                        : 'destructive'
                    }
                  >
                    {(result.comparison.accuracy * 100).toFixed(1)}%
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(result.timestamp).toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default MicrophoneCalibration;
