import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryManager } from '../src/core/memory';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('MemoryManager', () => {
  let manager: MemoryManager;
  let testDbPath: string;

  beforeEach(async () => {
    testDbPath = path.join(os.tmpdir(), `test-memory-${Date.now()}.db`);
    manager = new MemoryManager(testDbPath);
    await manager.initialize();
  });

  afterEach(async () => {
    await manager.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  it('应该成功初始化数据库', async () => {
    expect(fs.existsSync(testDbPath)).toBe(true);
  });

  it('应该创建 voice_inputs 表', async () => {
    const tables = await manager.getTables();
    expect(tables).toContain('voice_inputs');
  });

  it('应该创建 voice_inputs_fts 全文搜索表', async () => {
    const tables = await manager.getTables();
    expect(tables).toContain('voice_inputs_fts');
  });

  it('应该插入语音输入记录', async () => {
    const id = await manager.insertVoiceInput({
      timestamp: new Date(),
      language: 'zh',
      audioPath: '/test/audio.wav',
      audioDuration: 5.2,
      audioSize: 102400,
      recognizedText: '变量',
      confidence: 0.95
    });

    expect(id).toBeGreaterThan(0);
  });

  it('应该通过 FTS5 搜索文本', async () => {
    await manager.insertVoiceInput({
      timestamp: new Date(),
      language: 'zh',
      audioPath: '/test/audio1.wav',
      audioDuration: 3.0,
      audioSize: 50000,
      recognizedText: '创建一个变量',
      confidence: 0.92
    });

    const results = await manager.searchByText('变量');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].recognizedText).toContain('变量');
  });
});
