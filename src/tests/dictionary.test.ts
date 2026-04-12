import { describe, it, expect, beforeEach } from 'vitest';
import { DictionaryManager } from '../src/core/dictionary';

describe('DictionaryManager', () => {
  let manager: DictionaryManager;

  beforeEach(() => {
    manager = new DictionaryManager();
  });

  it('应该加载中文编程词典', async () => {
    await manager.loadDictionaries('zh');
    const result = manager.applyDictionary('变量', 'zh');
    expect(result).toBe('variable');
  });

  it('应该加载日文编程词典', async () => {
    await manager.loadDictionaries('ja');
    const result = manager.applyDictionary('変数', 'ja');
    expect(result).toBe('variable');
  });

  it('应该优先使用语言特定词典', async () => {
    await manager.loadDictionaries('zh');
    const result = manager.applyDictionary('如果否则', 'zh');
    expect(result).toBe('if else');
  });

  it('未匹配时应返回原文本', async () => {
    await manager.loadDictionaries('en');
    const result = manager.applyDictionary('unknown term', 'en');
    expect(result).toBe('unknown term');
  });
});
