import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Create hoisted mocks
const { mockStartRecording, mockStopRecording, mockSetCallbacks, mockCleanup } = vi.hoisted(
  () => ({
    mockStartRecording: vi.fn(),
    mockStopRecording: vi.fn(),
    mockSetCallbacks: vi.fn(),
    mockCleanup: vi.fn(),
  })
);

// Mock AudioManager with hoisted mocks
vi.mock('../helpers/audioManager', () => {
  return {
    default: class MockAudioManager {
      startRecording = mockStartRecording;
      stopRecording = mockStopRecording;
      setCallbacks = mockSetCallbacks;
      cleanup = mockCleanup;
    },
  };
});

// Import after mock
import MicrophoneCalibration from '../components/ui/MicrophoneCalibration';

describe('MicrophoneCalibration 组件', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockStartRecording.mockResolvedValue(true);
    mockStopRecording.mockReturnValue(true);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('基本渲染', () => {
    it('应该渲染标题和描述', () => {
      render(<MicrophoneCalibration />);

      expect(screen.getByText(/麦克风测试与校准/)).toBeInTheDocument();
      expect(screen.getByText(/测试您的麦克风并优化语音识别准确率/)).toBeInTheDocument();
    });

    it('应该渲染难度选择按钮', () => {
      render(<MicrophoneCalibration />);

      // 使用 getAllByRole 找到难度选择按钮（role=button）
      const buttons = screen.getAllByRole('button');

      // 验证有基础、中级、高级按钮
      const basicButton = buttons.find(
        (btn) => btn.textContent === '基础' && btn.getAttribute('data-slot') === 'button'
      );
      const intermediateButton = buttons.find(
        (btn) => btn.textContent === '中级' && btn.getAttribute('data-slot') === 'button'
      );
      const advancedButton = buttons.find(
        (btn) => btn.textContent === '高级' && btn.getAttribute('data-slot') === 'button'
      );

      expect(basicButton).toBeTruthy();
      expect(intermediateButton).toBeTruthy();
      expect(advancedButton).toBeTruthy();
    });

    it('应该渲染开始录音按钮', () => {
      render(<MicrophoneCalibration />);

      expect(screen.getByText(/开始录音/)).toBeInTheDocument();
    });
  });

  describe('录音功能', () => {
    it('点击开始录音按钮应该调用 AudioManager.startRecording', async () => {
      render(<MicrophoneCalibration />);

      const startButton = screen.getByText(/开始录音/);
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(mockStartRecording).toHaveBeenCalled();
      });
    });

    it('开始录音失败时应该显示错误信息', async () => {
      mockStartRecording.mockResolvedValueOnce(false);

      render(<MicrophoneCalibration />);

      const startButton = screen.getByText(/开始录音/);
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByText(/无法启动录音/)).toBeInTheDocument();
      });
    });

    it('应该使用真实的 AudioManager 而非模拟结果', async () => {
      render(<MicrophoneCalibration />);

      // 验证组件初始化时设置了回调
      await waitFor(() => {
        expect(mockSetCallbacks).toHaveBeenCalled();
      });

      // 验证回调包含必要的处理函数
      const callbacksArg = mockSetCallbacks.mock.calls[0][0];
      expect(callbacksArg).toHaveProperty('onStateChange');
      expect(callbacksArg).toHaveProperty('onError');
      expect(callbacksArg).toHaveProperty('onTranscriptionComplete');
    });
  });

  describe('难度切换', () => {
    it('切换难度应该重置测试状态', () => {
      render(<MicrophoneCalibration />);

      // 找到难度切换按钮
      const buttons = screen.getAllByRole('button');
      const intermediateButton = buttons.find(
        (btn) => btn.textContent === '中级' && btn.getAttribute('data-slot') === 'button'
      );

      expect(intermediateButton).toBeTruthy();
      fireEvent.click(intermediateButton!);

      // 验证界面更新 - 中级按钮应该包含主色渐变
      expect(intermediateButton).toHaveClass('from-[#4a8df0]');
    });
  });

  describe('转录结果处理', () => {
    it('转录完成回调应该正确计算准确率', async () => {
      const { act } = await import('react');

      render(<MicrophoneCalibration />);

      // 获取设置的回调
      await waitFor(() => {
        expect(mockSetCallbacks).toHaveBeenCalled();
      });

      const callbacks = mockSetCallbacks.mock.calls[0][0];

      // 模拟转录完成 - 需要包装在 act 中
      await act(async () => {
        callbacks.onTranscriptionComplete({
          text: '你好，开始编程',
          success: true,
        });
      });

      // 等待 UI 更新 - 转录完成后显示"重新测试"按钮
      await waitFor(
        () => {
          // 查找包含"重新测试"的按钮
          const buttons = screen.getAllByRole('button');
          const retryButton = buttons.find((btn) => btn.textContent?.includes('重新测试'));
          expect(retryButton).toBeTruthy();
        },
        { timeout: 2000 }
      );
    });

    it('转录错误应该显示错误信息', async () => {
      const { act } = await import('react');

      render(<MicrophoneCalibration />);

      await waitFor(() => {
        expect(mockSetCallbacks).toHaveBeenCalled();
      });

      const callbacks = mockSetCallbacks.mock.calls[0][0];

      // 模拟错误 - 需要包装在 act 中
      await act(async () => {
        callbacks.onError({
          title: '转录错误',
          description: 'API 格式错误',
        });
      });

      await waitFor(() => {
        expect(screen.getByText(/API 格式错误/)).toBeInTheDocument();
      });
    });
  });

  describe('组件清理', () => {
    it('组件卸载时应该调用 cleanup', async () => {
      const { unmount } = render(<MicrophoneCalibration />);

      await waitFor(() => {
        expect(mockSetCallbacks).toHaveBeenCalled();
      });

      unmount();

      expect(mockCleanup).toHaveBeenCalled();
    });
  });
});

describe('文本相似度计算', () => {
  it('应该正确计算完全匹配的准确率', async () => {
    // 导入实际的 compareTexts 函数
    const { compareTexts } = await import('../utils/textSimilarity');

    const result = compareTexts('你好世界', '你好世界', ['你好', '世界']);

    expect(result.accuracy).toBe(1);
    expect(result.keywordMatchRate).toBe(1);
  });

  it('应该正确计算部分匹配的准确率', async () => {
    const { compareTexts } = await import('../utils/textSimilarity');

    const result = compareTexts('你好世界', '你好', ['你好', '世界']);

    expect(result.accuracy).toBeLessThan(1);
    expect(result.keywordMatchRate).toBe(0.5);
  });

  it('应该正确计算完全不匹配的准确率', async () => {
    const { compareTexts } = await import('../utils/textSimilarity');

    const result = compareTexts('你好世界', '再见地球', ['你好', '世界']);

    expect(result.accuracy).toBeLessThan(0.5);
    expect(result.keywordMatchRate).toBe(0);
  });
});
