/**
 * TagManager 组件测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TagManager from '../components/TagManager';

// Mock useToast
vi.mock('../components/ui/Toast', () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

// Mock useTranslation to return Chinese translations for consistent testing
vi.mock('../hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: {
      tags: {
        manager: {
          existingTags: '现有标签',
          noTags: '暂无标签',
          noTagsDesc: '标签可以帮助你整理转录内容',
          createTag: '创建新标签',
          createButton: '创建标签',
          tagNamePlaceholder: '输入标签名称',
          selectColor: '选择颜色',
          usageTip: '使用提示',
          usageTipDesc: '在转录历史记录中，你可以为每条记录添加标签进行分类管理。',
          toast: {
            loadFailed: '加载失败',
            loadFailedDesc: '无法加载标签列表',
            createSuccess: '标签已创建',
            createFailed: '创建失败',
            deleteSuccess: '标签已删除',
            deleteFailed: '删除失败',
          },
        },
        colors: {
          blue: '蓝色',
          green: '绿色',
          yellow: '黄色',
          red: '红色',
          purple: '紫色',
          pink: '粉色',
          cyan: '青色',
          gray: '灰色',
        },
      },
    },
    language: 'zh-CN',
    changeLanguage: vi.fn(),
  }),
}));

// Mock window.electronAPI
const mockGetAllTags = vi.fn();
const mockCreateTag = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  mockGetAllTags.mockResolvedValue([]);

  Object.defineProperty(window, 'electronAPI', {
    value: { getAllTags: mockGetAllTags, createTag: mockCreateTag },
    writable: true,
    configurable: true,
  });
});

describe('TagManager', () => {
  describe('加载状态', () => {
    it('应该显示加载状态', () => {
      mockGetAllTags.mockImplementation(() => new Promise(() => {}));
      render(<TagManager />);
      expect(screen.getByText('加载失败...')).toBeInTheDocument();
    });
  });

  describe('标签列表', () => {
    it('没有标签时应该显示空状态', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByText('暂无标签')).toBeInTheDocument();
      });
    });

    it('有标签时应该显示标签列表', async () => {
      mockGetAllTags.mockResolvedValue([
        { id: 1, name: '重要', color: '#EF4444' },
        { id: 2, name: '待办', color: '#3B82F6' },
      ]);

      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByText('重要')).toBeInTheDocument();
        expect(screen.getByText('待办')).toBeInTheDocument();
      });
    });
  });

  describe('创建标签表单', () => {
    it('应该渲染创建表单', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByText('创建新标签')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('输入标签名称')).toBeInTheDocument();
      });
    });

    it('空名称时创建按钮应该禁用', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('输入标签名称')).toBeInTheDocument();
      });

      const buttons = screen.getAllByRole('button');
      const createButton = buttons.find((btn) => btn.textContent?.includes('创建标签'));
      expect(createButton).toBeDisabled();
    });

    it('输入名称后创建按钮应该启用', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('输入标签名称')).toBeInTheDocument();
      });

      fireEvent.change(screen.getByPlaceholderText('输入标签名称'), {
        target: { value: '新标签' },
      });

      const buttons = screen.getAllByRole('button');
      const createButton = buttons.find((btn) => btn.textContent?.includes('创建标签'));
      expect(createButton).not.toBeDisabled();
    });

    it('点击创建按钮应该调用 createTag', async () => {
      mockCreateTag.mockResolvedValue({ success: true, id: 1 });
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('输入标签名称')).toBeInTheDocument();
      });

      fireEvent.change(screen.getByPlaceholderText('输入标签名称'), {
        target: { value: '新标签' },
      });

      const buttons = screen.getAllByRole('button');
      const createButton = buttons.find((btn) => btn.textContent?.includes('创建标签'));
      fireEvent.click(createButton!);

      await waitFor(() => {
        expect(mockCreateTag).toHaveBeenCalledWith('新标签', '#3B82F6');
      });
    });
  });

  describe('颜色选择', () => {
    it('应该显示 8 个颜色选项', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByText('选择颜色')).toBeInTheDocument();
      });

      const colorButtons = screen.getAllByTitle(/色/);
      expect(colorButtons.length).toBe(8);
    });

    it('点击颜色按钮应该选中该颜色', async () => {
      mockCreateTag.mockResolvedValue({ success: true, id: 1 });
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByPlaceholderText('输入标签名称')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTitle('红色'));
      fireEvent.change(screen.getByPlaceholderText('输入标签名称'), {
        target: { value: '测试' },
      });

      const buttons = screen.getAllByRole('button');
      const createButton = buttons.find((btn) => btn.textContent?.includes('创建标签'));
      fireEvent.click(createButton!);

      await waitFor(() => {
        expect(mockCreateTag).toHaveBeenCalledWith('测试', '#EF4444');
      });
    });
  });

  describe('错误处理', () => {
    it('加载失败时不应该崩溃', () => {
      mockGetAllTags.mockRejectedValue(new Error('Network error'));

      expect(() => {
        render(<TagManager />);
      }).not.toThrow();
    });
  });

  describe('使用提示', () => {
    it('应该显示使用提示', async () => {
      render(<TagManager />);

      await waitFor(() => {
        expect(screen.getByText(/使用提示/)).toBeInTheDocument();
      });
    });
  });
});
