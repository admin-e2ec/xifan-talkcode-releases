/**
 * 导出工具函数测试
 *
 * 测试范围：
 * - exportToTxt
 * - exportToJson
 * - exportToCsv
 * - exportToMarkdown
 */

import { describe, it, expect } from 'vitest';
import {
  exportToTxt,
  exportToJson,
  exportToCsv,
  exportToMarkdown,
  TranscriptionItem,
} from '../utils/exportTranscriptions';

const mockTranscriptions: TranscriptionItem[] = [
  {
    id: 1,
    text: '这是第一段测试文本',
    timestamp: '2025-02-08T10:00:00.000Z',
    source: 'mic',
    model: 'whisper',
    duration_seconds: 5.5,
    language: 'zh-CN',
  },
  {
    id: 2,
    text: 'This is the second test text',
    timestamp: '2025-02-08T11:00:00.000Z',
    source: 'system',
    model: 'whisper',
    duration_seconds: 3.2,
    language: 'en-US',
  },
  {
    id: 3,
    text: '包含"引号"的文本',
    timestamp: '2025-02-08T12:00:00.000Z',
    source: 'mic',
  },
];

describe('exportToTxt', () => {
  it('应该正确导出为 TXT 格式', () => {
    const result = exportToTxt(mockTranscriptions);

    expect(result).toContain('这是第一段测试文本');
    expect(result).toContain('This is the second test text');
    expect(result).toContain('---');
  });

  it('应该包含时间戳', () => {
    const result = exportToTxt(mockTranscriptions);

    // 检查格式化的日期
    expect(result).toContain('[');
    expect(result).toContain(']');
  });

  it('应该处理空数组', () => {
    const result = exportToTxt([]);

    expect(result).toBe('');
  });

  it('应该处理单条记录', () => {
    const result = exportToTxt([mockTranscriptions[0]]);

    expect(result).toContain('这是第一段测试文本');
    expect(result).not.toContain('---');
  });
});

describe('exportToJson', () => {
  it('应该导出有效的 JSON', () => {
    const result = exportToJson(mockTranscriptions);
    const parsed = JSON.parse(result);

    expect(parsed).toHaveLength(3);
    expect(parsed[0].id).toBe(1);
    expect(parsed[0].text).toBe('这是第一段测试文本');
  });

  it('应该保留所有字段', () => {
    const result = exportToJson(mockTranscriptions);
    const parsed = JSON.parse(result);

    expect(parsed[0]).toHaveProperty('id');
    expect(parsed[0]).toHaveProperty('text');
    expect(parsed[0]).toHaveProperty('timestamp');
    expect(parsed[0]).toHaveProperty('source');
    expect(parsed[0]).toHaveProperty('model');
    expect(parsed[0]).toHaveProperty('duration_seconds');
    expect(parsed[0]).toHaveProperty('language');
  });

  it('应该使用缩进格式化', () => {
    const result = exportToJson(mockTranscriptions);

    expect(result).toContain('\n');
    expect(result).toContain('  ');
  });

  it('应该处理空数组', () => {
    const result = exportToJson([]);

    expect(result).toBe('[]');
  });
});

describe('exportToCsv', () => {
  it('应该包含 CSV 头部', () => {
    const result = exportToCsv(mockTranscriptions);
    const lines = result.split('\n');

    expect(lines[0]).toBe('ID,时间,文本,来源,模型,时长(秒),语言');
  });

  it('应该正确导出数据行', () => {
    const result = exportToCsv(mockTranscriptions);
    const lines = result.split('\n');

    expect(lines.length).toBe(4); // 1 header + 3 data rows
    expect(lines[1]).toContain('1');
    expect(lines[1]).toContain('mic');
    expect(lines[1]).toContain('whisper');
  });

  it('应该正确转义引号', () => {
    const result = exportToCsv(mockTranscriptions);

    // CSV 中的引号应该被转义为双引号
    expect(result).toContain('""引号""');
  });

  it('应该处理缺失的可选字段', () => {
    const result = exportToCsv(mockTranscriptions);
    const lines = result.split('\n');

    // 第三条记录没有 model, duration_seconds, language
    expect(lines[3]).toContain('mic');
  });

  it('应该处理空数组', () => {
    const result = exportToCsv([]);

    expect(result).toBe('ID,时间,文本,来源,模型,时长(秒),语言');
  });
});

describe('exportToMarkdown', () => {
  it('应该包含标题', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('# 转录历史记录');
  });

  it('应该包含导出时间', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('导出时间：');
  });

  it('应该包含元数据', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('**来源**:');
    expect(result).toContain('**模型**:');
    expect(result).toContain('**时长**:');
    expect(result).toContain('**语言**:');
  });

  it('应该翻译音频来源', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('麦克风');
    expect(result).toContain('系统音频');
  });

  it('应该使用二级标题显示时间', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('## ');
  });

  it('应该使用分隔线', () => {
    const result = exportToMarkdown(mockTranscriptions);

    expect(result).toContain('---');
  });

  it('应该处理空数组', () => {
    const result = exportToMarkdown([]);

    expect(result).toContain('# 转录历史记录');
    expect(result).toContain('导出时间：');
  });

  it('应该处理没有元数据的记录', () => {
    const noMetadata: TranscriptionItem[] = [
      {
        id: 1,
        text: '仅文本',
        timestamp: '2025-02-08T10:00:00.000Z',
      },
    ];

    const result = exportToMarkdown(noMetadata);

    expect(result).toContain('仅文本');
    expect(result).not.toContain('**来源**:');
  });
});

describe('边界情况', () => {
  it('应该处理包含换行符的文本', () => {
    const withNewlines: TranscriptionItem[] = [
      {
        id: 1,
        text: '第一行\n第二行\n第三行',
        timestamp: '2025-02-08T10:00:00.000Z',
      },
    ];

    const txtResult = exportToTxt(withNewlines);
    expect(txtResult).toContain('第一行\n第二行\n第三行');

    const csvResult = exportToCsv(withNewlines);
    expect(csvResult).toContain('"第一行\n第二行\n第三行"');
  });

  it('应该处理特殊字符', () => {
    const withSpecial: TranscriptionItem[] = [
      {
        id: 1,
        text: '<script>alert("XSS")</script>',
        timestamp: '2025-02-08T10:00:00.000Z',
      },
    ];

    const jsonResult = exportToJson(withSpecial);
    const parsed = JSON.parse(jsonResult);
    expect(parsed[0].text).toBe('<script>alert("XSS")</script>');
  });

  it('应该处理超长文本', () => {
    const longText = 'a'.repeat(10000);
    const withLongText: TranscriptionItem[] = [
      {
        id: 1,
        text: longText,
        timestamp: '2025-02-08T10:00:00.000Z',
      },
    ];

    const result = exportToTxt(withLongText);
    expect(result).toContain(longText);
  });

  it('应该处理 Unicode 字符', () => {
    const withUnicode: TranscriptionItem[] = [
      {
        id: 1,
        text: '你好世界 Hello 🌍 مرحبا',
        timestamp: '2025-02-08T10:00:00.000Z',
      },
    ];

    const txtResult = exportToTxt(withUnicode);
    expect(txtResult).toContain('你好世界 Hello 🌍 مرحبا');

    const jsonResult = exportToJson(withUnicode);
    const parsed = JSON.parse(jsonResult);
    expect(parsed[0].text).toBe('你好世界 Hello 🌍 مرحبا');
  });
});
