import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryManager } from '../src/core/memory';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('HybridSearch', () => {
  let manager: MemoryManager;
  let testDbPath: string;

  beforeEach(async () => {
    testDbPath = path.join(os.tmpdir(), `test-hybrid-${Date.now()}.db`);
    manager = new MemoryManager(testDbPath);
    await manager.initialize();

    // 插入测试数据
    await manager.insertVoiceInputWithEmbedding({
      timestamp: new Date(),
      language: 'zh',
      audioPath: '/test/audio1.wav',
      audioDuration: 3.0,
      audioSize: 50000,
      recognizedText: '创建一个新的变量',
      confidence: 0.92
    });

    await manager.insertVoiceInputWithEmbedding({
      timestamp: new Date(),
      language: 'zh',
      audioPath: '/test/audio2.wav',
      audioDuration: 2.5,
      audioSize: 45000,
      recognizedText: '定义一个函数',
      confidence: 0.88
    });
  }, 120000);

  afterEach(async () => {
    await manager.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  it('混合搜索应该返回相关结果', async () => {
    const results = await manager.hybridSearch('变量');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].recognizedText).toContain('变量');
  }, 60000);

  it('语义搜索应该找到相似概念', async () => {
    const results = await manager.semanticSearch('声明变量', 10);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].score).toBeGreaterThan(0.5);
  }, 60000);
});
