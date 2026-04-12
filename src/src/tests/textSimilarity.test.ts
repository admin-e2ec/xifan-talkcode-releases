import { describe, it, expect } from 'vitest';
import {
  calculateEditDistance,
  calculateAccuracy,
  calculateCER,
  generateDiffs,
  calculateKeywordMatchRate,
  compareTexts,
  formatAccuracy,
  getAccuracyGrade,
} from '../utils/textSimilarity';

describe('textSimilarity', () => {
  describe('calculateEditDistance', () => {
    it('应该返回 0 当两个字符串相同', () => {
      expect(calculateEditDistance('你好世界', '你好世界')).toBe(0);
      expect(calculateEditDistance('hello', 'hello')).toBe(0);
      expect(calculateEditDistance('', '')).toBe(0);
    });

    it('应该计算插入操作的距离', () => {
      expect(calculateEditDistance('你好', '你好世界')).toBe(2);
      expect(calculateEditDistance('', '你好')).toBe(2);
    });

    it('应该计算删除操作的距离', () => {
      expect(calculateEditDistance('你好世界', '你好')).toBe(2);
      expect(calculateEditDistance('你好', '')).toBe(2);
    });

    it('应该计算替换操作的距离', () => {
      expect(calculateEditDistance('你好', '我好')).toBe(1);
      expect(calculateEditDistance('异步', '一部')).toBe(2);
    });

    it('应该计算混合操作的距离', () => {
      expect(calculateEditDistance('创建函数', '创建一个函数')).toBe(2);
      expect(calculateEditDistance('getUserInfo', 'getUser')).toBe(4);
    });

    it('应该处理中英混合文本', () => {
      expect(calculateEditDistance('React 组件', 'React组件')).toBe(1);
      expect(calculateEditDistance('使用 useState', '使用useState')).toBe(1);
    });
  });

  describe('calculateAccuracy', () => {
    it('应该返回 1.0 当文本完全匹配', () => {
      expect(calculateAccuracy('你好世界', '你好世界')).toBe(1.0);
      expect(calculateAccuracy('', '')).toBe(1.0);
    });

    it('应该正确计算准确率', () => {
      expect(calculateAccuracy('你好世界', '你好')).toBe(0.5);
      expect(calculateAccuracy('你好', '你好世界')).toBe(0.5);
    });

    it('应该返回 0 当文本完全不同', () => {
      const accuracy = calculateAccuracy('你好', '世界');
      expect(accuracy).toBe(0);
    });

    it('应该处理空字符串', () => {
      expect(calculateAccuracy('', '你好')).toBe(0);
      expect(calculateAccuracy('你好', '')).toBe(0);
      expect(calculateAccuracy('', '')).toBe(1.0);
    });

    it('应该计算接近但不完全匹配的文本', () => {
      const accuracy = calculateAccuracy('创建异步函数', '创建一部函数');
      expect(accuracy).toBeGreaterThan(0.6);
      expect(accuracy).toBeLessThan(0.9);
    });
  });

  describe('calculateCER', () => {
    it('应该返回 0 当文本完全匹配', () => {
      expect(calculateCER('你好世界', '你好世界')).toBe(0);
    });

    it('应该正确计算字符错误率', () => {
      expect(calculateCER('你好世界', '你好')).toBe(0.5);
    });

    it('应该处理识别文本比参考文本长的情况', () => {
      const cer = calculateCER('你好', '你好世界');
      expect(cer).toBeGreaterThan(0);
    });

    it('应该处理空字符串', () => {
      expect(calculateCER('', '')).toBe(0);
      expect(calculateCER('', '你好')).toBe(1.0);
    });
  });

  describe('generateDiffs', () => {
    it('应该生成空差异数组当文本相同', () => {
      const diffs = generateDiffs('你好', '你好');
      expect(diffs.every((d) => d.type === 'equal')).toBe(true);
      expect(diffs).toHaveLength(2);
    });

    it('应该检测插入操作', () => {
      const diffs = generateDiffs('你好', '你好世界');
      const insertions = diffs.filter((d) => d.type === 'insert');
      expect(insertions.length).toBeGreaterThan(0);
    });

    it('应该检测删除操作', () => {
      const diffs = generateDiffs('你好世界', '你好');
      const deletions = diffs.filter((d) => d.type === 'delete');
      expect(deletions.length).toBeGreaterThan(0);
    });

    it('应该检测替换操作', () => {
      const diffs = generateDiffs('异步', '一部');
      const replacements = diffs.filter((d) => d.type === 'replace');
      expect(replacements.length).toBeGreaterThan(0);
    });

    it('应该生成正确的位置信息', () => {
      const diffs = generateDiffs('abc', 'adc');
      const replaceOp = diffs.find((d) => d.type === 'replace');
      expect(replaceOp).toBeDefined();
      expect(replaceOp?.referenceChar).toBe('b');
      expect(replaceOp?.hypothesisChar).toBe('d');
    });
  });

  describe('calculateKeywordMatchRate', () => {
    it('应该返回 1.0 当所有关键词都匹配', () => {
      const rate = calculateKeywordMatchRate(
        '创建一个异步函数',
        '创建一个异步函数',
        ['创建', '异步', '函数']
      );
      expect(rate).toBe(1.0);
    });

    it('应该返回部分匹配率', () => {
      const rate = calculateKeywordMatchRate(
        '创建一个异步函数',
        '创建一个一部函数',
        ['创建', '异步', '函数']
      );
      expect(rate).toBeCloseTo(2 / 3, 2);
    });

    it('应该返回 0 当没有关键词匹配', () => {
      const rate = calculateKeywordMatchRate(
        '创建异步函数',
        '你好世界',
        ['创建', '异步', '函数']
      );
      expect(rate).toBe(0);
    });

    it('应该返回 1.0 当关键词列表为空', () => {
      const rate = calculateKeywordMatchRate('任何文本', '任何文本', []);
      expect(rate).toBe(1.0);
    });

    it('应该正确处理英文关键词', () => {
      const rate = calculateKeywordMatchRate(
        'create async function getUserInfo',
        'create async function getUser',
        ['create', 'async', 'function', 'getUserInfo']
      );
      expect(rate).toBe(0.75);
    });
  });

  describe('compareTexts', () => {
    it('应该返回完整的比较结果', () => {
      const result = compareTexts('你好世界', '你好');
      expect(result).toHaveProperty('accuracy');
      expect(result).toHaveProperty('cer');
      expect(result).toHaveProperty('editDistance');
      expect(result).toHaveProperty('diffs');
      expect(result.accuracy).toBe(0.5);
    });

    it('应该包含关键词匹配率当提供关键词时', () => {
      const result = compareTexts('你好世界', '你好', ['你好', '世界']);
      expect(result).toHaveProperty('keywordMatchRate');
      expect(result.keywordMatchRate).toBe(0.5);
    });

    it('应该不包含关键词匹配率当未提供关键词时', () => {
      const result = compareTexts('你好世界', '你好');
      expect(result.keywordMatchRate).toBeUndefined();
    });

    it('应该正确处理完全匹配的情况', () => {
      const result = compareTexts('你好', '你好', ['你好']);
      expect(result.accuracy).toBe(1.0);
      expect(result.cer).toBe(0);
      expect(result.editDistance).toBe(0);
      expect(result.keywordMatchRate).toBe(1.0);
    });

    it('应该正确处理复杂的中文技术文本', () => {
      const result = compareTexts(
        '创建一个名为 getUserInfo 的异步函数',
        '创建一个名为 getUserInfo 的一部函数',
        ['创建', 'getUserInfo', '异步', '函数']
      );
      expect(result.accuracy).toBeGreaterThan(0.8);
      expect(result.keywordMatchRate).toBeCloseTo(0.75, 2);
    });
  });

  describe('formatAccuracy', () => {
    it('应该格式化为百分比', () => {
      expect(formatAccuracy(0.953)).toBe('95.3%');
      expect(formatAccuracy(1.0)).toBe('100.0%');
      expect(formatAccuracy(0.0)).toBe('0.0%');
    });

    it('应该保留一位小数', () => {
      expect(formatAccuracy(0.8567)).toBe('85.7%');
      expect(formatAccuracy(0.1234)).toBe('12.3%');
    });
  });

  describe('getAccuracyGrade', () => {
    it('应该返回 excellent 当准确率 >= 95%', () => {
      expect(getAccuracyGrade(0.95)).toBe('excellent');
      expect(getAccuracyGrade(1.0)).toBe('excellent');
    });

    it('应该返回 good 当准确率在 85-95% 之间', () => {
      expect(getAccuracyGrade(0.85)).toBe('good');
      expect(getAccuracyGrade(0.90)).toBe('good');
      expect(getAccuracyGrade(0.949)).toBe('good');
    });

    it('应该返回 fair 当准确率在 70-85% 之间', () => {
      expect(getAccuracyGrade(0.70)).toBe('fair');
      expect(getAccuracyGrade(0.80)).toBe('fair');
      expect(getAccuracyGrade(0.849)).toBe('fair');
    });

    it('应该返回 poor 当准确率 < 70%', () => {
      expect(getAccuracyGrade(0.69)).toBe('poor');
      expect(getAccuracyGrade(0.50)).toBe('poor');
      expect(getAccuracyGrade(0.0)).toBe('poor');
    });
  });

  describe('边界情况和异常输入', () => {
    it('应该处理非常长的字符串', () => {
      const longStr1 = '测试'.repeat(100);
      const longStr2 = '测试'.repeat(99) + '错误';
      const accuracy = calculateAccuracy(longStr1, longStr2);
      expect(accuracy).toBeGreaterThan(0.9);
    });

    it('应该处理单字符差异', () => {
      const accuracy = calculateAccuracy('a', 'b');
      expect(accuracy).toBe(0);
    });

    it('应该处理只有空格的差异', () => {
      const accuracy = calculateAccuracy('你好世界', '你好 世界');
      expect(accuracy).toBeGreaterThan(0.7);
    });

    it('应该处理特殊字符', () => {
      const result = compareTexts('Hello!', 'Hello?');
      expect(result.accuracy).toBeGreaterThan(0.8);
    });

    it('应该处理数字', () => {
      const result = compareTexts('123456', '123457');
      expect(result.accuracy).toBeCloseTo(5 / 6, 2);
    });
  });
});
