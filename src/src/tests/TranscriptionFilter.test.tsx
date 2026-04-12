/**
 * TranscriptionFilter 组件测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TranscriptionFilter from '../components/TranscriptionFilter';

// Mock useTranslation to return Chinese translations
vi.mock('../hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: {
      controlPanel: {
        filter: {
          searchPlaceholder: '搜索转录内容...',
          sourceAll: '全部',
          sourceMic: '麦克风',
          sourceSystem: '系统音频',
          dateAll: '全部时间',
          dateToday: '今天',
          dateWeek: '本周',
          dateMonth: '本月',
        },
      },
    },
    language: 'zh-CN',
    changeLanguage: vi.fn(),
  }),
}));

// Mock window.electronAPI
beforeEach(() => {
  vi.clearAllMocks();

  Object.defineProperty(window, 'electronAPI', {
    value: { getAllTags: vi.fn().mockResolvedValue([]) },
    writable: true,
    configurable: true,
  });
});

describe('TranscriptionFilter', () => {
  describe('搜索功能', () => {
    it('应该渲染搜索输入框', () => {
      render(<TranscriptionFilter onFilterChange={vi.fn()} />);
      expect(screen.getByPlaceholderText('搜索转录内容...')).toBeInTheDocument();
    });

    it('输入搜索词应该触发回调', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.change(screen.getByPlaceholderText('搜索转录内容...'), {
        target: { value: '测试' },
      });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ searchQuery: '测试' })
      );
    });

    it('清空搜索词应该触发回调', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      const input = screen.getByPlaceholderText('搜索转录内容...');
      fireEvent.change(input, { target: { value: '测试' } });
      fireEvent.change(input, { target: { value: '' } });

      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ searchQuery: '' })
      );
    });
  });

  describe('音频源筛选', () => {
    it('应该渲染音频源筛选按钮', () => {
      render(<TranscriptionFilter onFilterChange={vi.fn()} />);

      expect(screen.getByText('全部')).toBeInTheDocument();
      expect(screen.getByText('麦克风')).toBeInTheDocument();
      expect(screen.getByText('系统音频')).toBeInTheDocument();
    });

    it('点击麦克风按钮应该触发筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('麦克风'));

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ source: 'mic' })
      );
    });

    it('点击系统音频按钮应该触发筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('系统音频'));

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ source: 'system' })
      );
    });

    it('点击全部按钮应该重置筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('麦克风'));
      fireEvent.click(screen.getByText('全部'));

      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ source: 'all' })
      );
    });
  });

  describe('时间范围筛选', () => {
    it('应该渲染时间范围筛选按钮', () => {
      render(<TranscriptionFilter onFilterChange={vi.fn()} />);

      expect(screen.getByText('全部时间')).toBeInTheDocument();
      expect(screen.getByText('今天')).toBeInTheDocument();
      expect(screen.getByText('本周')).toBeInTheDocument();
      expect(screen.getByText('本月')).toBeInTheDocument();
    });

    it('点击今天按钮应该触发筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('今天'));

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ dateRange: 'today' })
      );
    });

    it('点击本周按钮应该触发筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('本周'));

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ dateRange: 'week' })
      );
    });

    it('点击本月按钮应该触发筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('本月'));

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({ dateRange: 'month' })
      );
    });

    it('点击全部时间按钮应该重置筛选', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      fireEvent.click(screen.getByText('今天'));
      fireEvent.click(screen.getByText('全部时间'));

      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ dateRange: 'all' })
      );
    });
  });

  describe('标签筛选', () => {
    it('没有标签时不应该显示标签按钮', () => {
      render(<TranscriptionFilter onFilterChange={vi.fn()} />);
      expect(screen.queryByText('重要')).not.toBeInTheDocument();
    });
  });

  describe('组合筛选', () => {
    it('应该支持同时设置多个筛选条件', () => {
      const mockOnChange = vi.fn();
      render(<TranscriptionFilter onFilterChange={mockOnChange} />);

      // 输入搜索词
      fireEvent.change(screen.getByPlaceholderText('搜索转录内容...'), {
        target: { value: '测试' },
      });

      // 选择音频源
      fireEvent.click(screen.getByText('麦克风'));

      // 选择时间范围
      fireEvent.click(screen.getByText('今天'));

      // 验证最后一次调用包含所有条件
      expect(mockOnChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          searchQuery: '测试',
          source: 'mic',
          dateRange: 'today',
        })
      );
    });
  });

  describe('错误处理', () => {
    it('加载标签失败时不应该崩溃', () => {
      Object.defineProperty(window, 'electronAPI', {
        value: { getAllTags: vi.fn().mockRejectedValue(new Error('Network error')) },
        writable: true,
        configurable: true,
      });

      expect(() => {
        render(<TranscriptionFilter onFilterChange={vi.fn()} />);
      }).not.toThrow();
    });
  });
});
