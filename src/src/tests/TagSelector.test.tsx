/**
 * TagSelector 组件测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TagSelector from '../components/TagSelector';

// Mock useTranslation to return Chinese translations
vi.mock('../hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: {
      tags: {
        selector: {
          manageLabel: '管理标签',
          loading: '加载中...',
          noTags: '暂无标签',
          noTagsDesc: '请先在设置中创建标签',
        },
      },
    },
    language: 'zh-CN',
    changeLanguage: vi.fn(),
  }),
}));

// Mock window.electronAPI
const mockGetAllTags = vi.fn();
const mockAddTagToTranscription = vi.fn();
const mockRemoveTagFromTranscription = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();

  mockGetAllTags.mockResolvedValue([
    { id: 1, name: '重要', color: '#EF4444' },
    { id: 2, name: '待办', color: '#3B82F6' },
  ]);

  Object.defineProperty(window, 'electronAPI', {
    value: {
      getAllTags: mockGetAllTags,
      addTagToTranscription: mockAddTagToTranscription,
      removeTagFromTranscription: mockRemoveTagFromTranscription,
    },
    writable: true,
    configurable: true,
  });
});

describe('TagSelector', () => {
  describe('初始渲染', () => {
    it('应该渲染触发按钮', () => {
      render(<TagSelector transcriptionId={1} />);
      expect(screen.getByTitle('管理标签')).toBeInTheDocument();
    });

    it('初始状态下下拉菜单应该关闭', () => {
      render(<TagSelector transcriptionId={1} />);
      expect(screen.queryByText('重要')).not.toBeInTheDocument();
    });

    it('有选中标签时应该显示计数', async () => {
      render(<TagSelector transcriptionId={1} selectedTagIds={[1, 2]} />);
      await waitFor(() => {
        expect(screen.getByText('2')).toBeInTheDocument();
      });
    });
  });

  describe('下拉菜单', () => {
    it('点击按钮应该打开下拉菜单', async () => {
      render(<TagSelector transcriptionId={1} />);

      fireEvent.click(screen.getByTitle('管理标签'));

      await waitFor(() => {
        expect(screen.getByText('重要')).toBeInTheDocument();
        expect(screen.getByText('待办')).toBeInTheDocument();
      });
    });

    it('没有标签时应该显示提示', async () => {
      mockGetAllTags.mockResolvedValue([]);
      render(<TagSelector transcriptionId={1} />);

      fireEvent.click(screen.getByTitle('管理标签'));

      await waitFor(() => {
        expect(screen.getByText('暂无标签')).toBeInTheDocument();
      });
    });
  });

  describe('标签选择', () => {
    it('点击未选中的标签应该添加', async () => {
      const mockOnChange = vi.fn();
      mockAddTagToTranscription.mockResolvedValue({ success: true });

      render(
        <TagSelector
          transcriptionId={1}
          selectedTagIds={[]}
          onTagsChange={mockOnChange}
        />
      );

      fireEvent.click(screen.getByTitle('管理标签'));

      await waitFor(() => {
        expect(screen.getByText('重要')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('重要'));

      await waitFor(() => {
        expect(mockAddTagToTranscription).toHaveBeenCalledWith(1, 1);
      });
    });

    it('点击已选中的标签应该移除', async () => {
      const mockOnChange = vi.fn();
      mockRemoveTagFromTranscription.mockResolvedValue({ success: true });

      render(
        <TagSelector
          transcriptionId={1}
          selectedTagIds={[1]}
          onTagsChange={mockOnChange}
        />
      );

      fireEvent.click(screen.getByTitle('管理标签'));

      await waitFor(() => {
        const tagElements = screen.getAllByText('重要');
        expect(tagElements.length).toBeGreaterThanOrEqual(1);
      });

      const tagButtons = screen.getAllByText('重要');
      const dropdownButton = tagButtons.find(el =>
        el.closest('button')?.classList.contains('w-full')
      );
      if (dropdownButton) {
        fireEvent.click(dropdownButton);
      } else {
        fireEvent.click(tagButtons[tagButtons.length - 1]);
      }

      await waitFor(() => {
        expect(mockRemoveTagFromTranscription).toHaveBeenCalledWith(1, 1);
      });
    });
  });

  describe('错误处理', () => {
    it('加载标签失败时不应该崩溃', () => {
      mockGetAllTags.mockRejectedValue(new Error('Network error'));

      expect(() => {
        render(<TagSelector transcriptionId={1} />);
      }).not.toThrow();
    });
  });

  describe('Props 处理', () => {
    it('应该正确处理 transcriptionId', async () => {
      mockAddTagToTranscription.mockResolvedValue({ success: true });

      render(<TagSelector transcriptionId={42} selectedTagIds={[]} />);

      fireEvent.click(screen.getByTitle('管理标签'));

      await waitFor(() => {
        expect(screen.getByText('重要')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('重要'));

      await waitFor(() => {
        expect(mockAddTagToTranscription).toHaveBeenCalledWith(42, 1);
      });
    });
  });
});
