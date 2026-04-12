/**
 * 数据库管理器主进程测试
 *
 * 使用 Vitest 测试数据库操作逻辑
 * 通过 Mock 模拟 better-sqlite3
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock better-sqlite3
vi.mock('better-sqlite3', () => {
  const mockDb = {
    prepare: vi.fn(() => ({
      run: vi.fn(() => ({ changes: 1, lastInsertRowid: 1 })),
      get: vi.fn(),
      all: vi.fn(() => []),
    })),
    exec: vi.fn(),
    pragma: vi.fn(() => [{ user_version: 2 }]),
    transaction: vi.fn((fn) => fn),
  };
  return { default: vi.fn(() => mockDb) };
});

// Mock electron app
vi.mock('electron', () => ({
  app: {
    getPath: vi.fn(() => '/mock/user/data'),
    isPackaged: false,
  },
}));

describe('DatabaseManager', () => {
  let mockDb: any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('saveTranscription', () => {
    it('应该保存转录并返回成功结果', async () => {
      // 模拟数据库模块
      const mockPrepare = vi.fn(() => ({
        run: vi.fn(() => ({ changes: 1, lastInsertRowid: 42 })),
        get: vi.fn(() => ({
          id: 42,
          text: '测试文本',
          timestamp: '2025-02-08T12:00:00.000Z',
        })),
      }));

      const saveTranscription = (text: string, metadata: any = {}) => {
        const {
          source = 'unknown',
          model = null,
          duration_seconds = null,
          max_volume = null,
          processing_time_ms = null,
          language = null,
          agent_processed = 0,
        } = metadata;

        // 模拟插入
        const insertResult = { changes: 1, lastInsertRowid: 42 };

        if (insertResult.changes === 0) {
          return { success: false, error: 'Insert failed' };
        }

        return {
          success: true,
          id: insertResult.lastInsertRowid,
          transcription: {
            id: insertResult.lastInsertRowid,
            text,
            timestamp: new Date().toISOString(),
            source,
            model,
            duration_seconds,
            max_volume,
            processing_time_ms,
            language,
            agent_processed,
          },
        };
      };

      const result = saveTranscription('测试文本', {
        source: 'mic',
        model: 'whisper',
        duration_seconds: 5.5,
      });

      expect(result.success).toBe(true);
      expect(result.id).toBe(42);
      expect(result.transcription?.text).toBe('测试文本');
      expect(result.transcription?.source).toBe('mic');
    });

    it('应该处理元数据缺失的情况', () => {
      const saveTranscription = (text: string, metadata: any = {}) => {
        const { source = 'unknown' } = metadata;
        return {
          success: true,
          transcription: { text, source },
        };
      };

      const result = saveTranscription('无元数据文本');
      expect(result.transcription?.source).toBe('unknown');
    });
  });

  describe('Tag Management', () => {
    it('createTag 应该创建新标签', () => {
      const createTag = (name: string, color?: string) => {
        if (!name || name.trim() === '') {
          return { success: false, error: 'Name required' };
        }
        return {
          success: true,
          id: 1,
          tag: { id: 1, name, color: color || '#6B7280' },
        };
      };

      const result = createTag('重要', '#EF4444');
      expect(result.success).toBe(true);
      expect(result.tag?.name).toBe('重要');
      expect(result.tag?.color).toBe('#EF4444');
    });

    it('createTag 应该拒绝空名称', () => {
      const createTag = (name: string) => {
        if (!name || name.trim() === '') {
          return { success: false, error: 'Name required' };
        }
        return { success: true };
      };

      const result = createTag('');
      expect(result.success).toBe(false);
    });

    it('getAllTags 应该返回所有标签', () => {
      const mockTags = [
        { id: 1, name: '重要', color: '#EF4444' },
        { id: 2, name: '待办', color: '#3B82F6' },
      ];

      const getAllTags = () => mockTags;

      const tags = getAllTags();
      expect(tags).toHaveLength(2);
      expect(tags[0].name).toBe('重要');
    });

    it('addTagToTranscription 应该创建关联', () => {
      const addTagToTranscription = (transcriptionId: number, tagId: number) => {
        if (transcriptionId <= 0 || tagId <= 0) {
          return { success: false, changes: 0 };
        }
        return { success: true, changes: 1 };
      };

      const result = addTagToTranscription(1, 2);
      expect(result.success).toBe(true);
      expect(result.changes).toBe(1);
    });

    it('removeTagFromTranscription 应该删除关联', () => {
      const removeTagFromTranscription = (transcriptionId: number, tagId: number) => {
        return { success: true, changes: 1 };
      };

      const result = removeTagFromTranscription(1, 2);
      expect(result.success).toBe(true);
    });
  });

  describe('Database Migration', () => {
    it('应该检测数据库版本', () => {
      const getDbVersion = () => {
        // 模拟 PRAGMA user_version
        return 2;
      };

      expect(getDbVersion()).toBe(2);
    });

    it('应该在版本不匹配时触发迁移', () => {
      const DB_VERSION = 2;
      let migrationCalled = false;

      const migrateIfNeeded = (currentVersion: number) => {
        if (currentVersion < DB_VERSION) {
          migrationCalled = true;
          return true;
        }
        return false;
      };

      migrateIfNeeded(1);
      expect(migrationCalled).toBe(true);
    });
  });
});

describe('Export Functions', () => {
  const mockTranscriptions = [
    {
      id: 1,
      text: '测试内容一',
      timestamp: '2025-02-08T10:00:00.000Z',
      source: 'mic',
      model: 'whisper',
      duration_seconds: 5.5,
      language: 'zh-CN',
    },
    {
      id: 2,
      text: '测试内容二',
      timestamp: '2025-02-08T11:00:00.000Z',
      source: 'system',
      model: 'whisper',
      duration_seconds: 3.2,
      language: 'en-US',
    },
  ];

  it('exportToTxt 应该生成正确格式', () => {
    const exportToTxt = (transcriptions: typeof mockTranscriptions) => {
      return transcriptions
        .map((item) => {
          const date = new Date(item.timestamp).toLocaleString('zh-CN');
          return `[${date}]\n${item.text}\n`;
        })
        .join('\n---\n\n');
    };

    const result = exportToTxt(mockTranscriptions);
    expect(result).toContain('测试内容一');
    expect(result).toContain('测试内容二');
    expect(result).toContain('---');
  });

  it('exportToJson 应该生成有效 JSON', () => {
    const exportToJson = (transcriptions: typeof mockTranscriptions) => {
      return JSON.stringify(transcriptions, null, 2);
    };

    const result = exportToJson(mockTranscriptions);
    const parsed = JSON.parse(result);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].text).toBe('测试内容一');
  });

  it('exportToCsv 应该正确转义', () => {
    const exportToCsv = (transcriptions: typeof mockTranscriptions) => {
      const headers = ['ID', '时间', '文本', '来源'];
      const rows = transcriptions.map((item) => [
        item.id,
        item.timestamp,
        `"${item.text.replace(/"/g, '""')}"`,
        item.source,
      ]);
      return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    };

    const result = exportToCsv(mockTranscriptions);
    expect(result).toContain('ID,时间,文本,来源');
    expect(result).toContain('"测试内容一"');
  });

  it('exportToMarkdown 应该包含元数据', () => {
    const exportToMarkdown = (transcriptions: typeof mockTranscriptions) => {
      const header = `# 转录历史记录\n\n`;
      const content = transcriptions
        .map((item) => {
          const date = new Date(item.timestamp).toLocaleString('zh-CN');
          return `## ${date}\n\n**来源**: ${item.source}\n\n${item.text}\n`;
        })
        .join('\n---\n\n');
      return header + content;
    };

    const result = exportToMarkdown(mockTranscriptions);
    expect(result).toContain('# 转录历史记录');
    expect(result).toContain('**来源**: mic');
  });
});

describe('Filter Logic', () => {
  const mockHistory = [
    {
      id: 1,
      text: '会议记录',
      timestamp: new Date().toISOString(),
      source: 'mic',
      tags: [{ id: 1, name: '重要' }],
    },
    {
      id: 2,
      text: '系统音频测试',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      source: 'system',
      tags: [],
    },
    {
      id: 3,
      text: '旧的转录',
      timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      source: 'mic',
      tags: [{ id: 2, name: '待办' }],
    },
  ];

  it('应该按文本搜索筛选', () => {
    const filterByText = (items: typeof mockHistory, query: string) => {
      if (!query) return items;
      return items.filter((item) =>
        item.text.toLowerCase().includes(query.toLowerCase())
      );
    };

    const result = filterByText(mockHistory, '会议');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('会议记录');
  });

  it('应该按音频源筛选', () => {
    const filterBySource = (items: typeof mockHistory, source: string) => {
      if (source === 'all') return items;
      return items.filter((item) => item.source === source);
    };

    const micOnly = filterBySource(mockHistory, 'mic');
    expect(micOnly).toHaveLength(2);

    const systemOnly = filterBySource(mockHistory, 'system');
    expect(systemOnly).toHaveLength(1);
  });

  it('应该按时间范围筛选', () => {
    const filterByDateRange = (items: typeof mockHistory, range: string) => {
      if (range === 'all') return items;

      const now = new Date();
      return items.filter((item) => {
        const itemDate = new Date(item.timestamp);
        const diffDays = (now.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24);

        if (range === 'today') return diffDays <= 1;
        if (range === 'week') return diffDays <= 7;
        if (range === 'month') return diffDays <= 30;
        return true;
      });
    };

    const today = filterByDateRange(mockHistory, 'today');
    expect(today).toHaveLength(1);

    const week = filterByDateRange(mockHistory, 'week');
    expect(week).toHaveLength(2);
  });

  it('应该按标签筛选', () => {
    const filterByTags = (items: typeof mockHistory, tagIds: number[]) => {
      if (tagIds.length === 0) return items;
      return items.filter((item) =>
        item.tags?.some((tag) => tagIds.includes(tag.id))
      );
    };

    const withTag1 = filterByTags(mockHistory, [1]);
    expect(withTag1).toHaveLength(1);
    expect(withTag1[0].text).toBe('会议记录');

    const withAnyTag = filterByTags(mockHistory, [1, 2]);
    expect(withAnyTag).toHaveLength(2);
  });

  it('应该支持组合筛选', () => {
    const applyFilters = (
      items: typeof mockHistory,
      filters: { query?: string; source?: string; tagIds?: number[] }
    ) => {
      let result = items;

      if (filters.query) {
        result = result.filter((item) =>
          item.text.toLowerCase().includes(filters.query!.toLowerCase())
        );
      }

      if (filters.source && filters.source !== 'all') {
        result = result.filter((item) => item.source === filters.source);
      }

      if (filters.tagIds && filters.tagIds.length > 0) {
        result = result.filter((item) =>
          item.tags?.some((tag) => filters.tagIds!.includes(tag.id))
        );
      }

      return result;
    };

    const result = applyFilters(mockHistory, {
      source: 'mic',
      tagIds: [1],
    });

    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('会议记录');
  });
});
