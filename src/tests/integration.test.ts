import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MemoryManager } from '../src/core/memory';
import { AudioStorageManager } from '../src/core/audio-storage';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('集成测试：完整语音输入流程', () => {
  let memoryManager: MemoryManager;
  let audioStorage: AudioStorageManager;
  let testDbPath: string;
  let testAudioPath: string;

  beforeEach(async () => {
    testDbPath = path.join(os.tmpdir(), `test-integration-${Date.now()}.db`);
    testAudioPath = path.join(os.tmpdir(), `test-audio-${Date.now()}`);

    memoryManager = new MemoryManager(testDbPath);
    await memoryManager.initialize();

    audioStorage = new AudioStorageManager(testAudioPath);
    audioStorage.ensureDirectoryExists();
  }, 120000);

  afterEach(async () => {
    await memoryManager.close();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    if (fs.existsSync(testAudioPath)) {
      fs.rmSync(testAudioPath, { recursive: true, force: true });
    }
  });

  it('应该完成完整的语音输入流程', async () => {
    // 1. 模拟音频采集
    const audioBuffer = Buffer.from('fake audio data for testing');

    // 2. 保存音频文件
    const audioPath = await audioStorage.saveAudioFile(audioBuffer, 'zh');
    expect(fs.existsSync(audioPath)).toBe(true);

    // 3. 模拟 STT 转录
    const recognizedText = '创建一个变量';

    // 4. 保存到记忆系统（带语义向量）
    const id = await memoryManager.insertVoiceInputWithEmbedding({
      timestamp: new Date(),
      language: 'zh',
      audioPath: audioPath,
      audioDuration: 2.5,
      audioSize: audioBuffer.length,
      recognizedText: recognizedText,
      confidence: 0.95
    });

    expect(id).toBeGreaterThan(0);

    // 5. 词法搜索验证
    const textResults = await memoryManager.searchByText('变量');
    expect(textResults.length).toBeGreaterThan(0);
    expect(textResults[0].recognizedText).toContain('变量');

    // 6. 语义搜索验证
    const semanticResults = await memoryManager.semanticSearch('定义变量');
    expect(semanticResults.length).toBeGreaterThan(0);
    expect(semanticResults[0].score).toBeGreaterThan(0.5);

    // 7. 混合搜索验证
    const hybridResults = await memoryManager.hybridSearch('变量');
    expect(hybridResults.length).toBeGreaterThan(0);

    // 8. 验证音频文件存在
    expect(fs.existsSync(audioPath)).toBe(true);
  }, 120000);
});
