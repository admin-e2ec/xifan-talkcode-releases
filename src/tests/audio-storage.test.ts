import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AudioStorageManager } from '../src/core/audio-storage';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('AudioStorageManager', () => {
  let manager: AudioStorageManager;
  let testAudioPath: string;

  beforeEach(() => {
    testAudioPath = path.join(os.tmpdir(), `test-audio-${Date.now()}`);
    manager = new AudioStorageManager(testAudioPath);
  });

  afterEach(() => {
    if (fs.existsSync(testAudioPath)) {
      fs.rmSync(testAudioPath, { recursive: true, force: true });
    }
  });

  it('应该创建音频存储目录', () => {
    manager.ensureDirectoryExists();
    expect(fs.existsSync(testAudioPath)).toBe(true);
  });

  it('应该保存音频文件', async () => {
    const audioBuffer = Buffer.from('fake audio data');
    const filePath = await manager.saveAudioFile(audioBuffer, 'zh');

    expect(fs.existsSync(filePath)).toBe(true);
    expect(filePath).toContain('.wav');
    expect(filePath).toContain('zh');
  });

  it('应该生成正确的文件名格式', () => {
    const fileName = manager.generateFileName('en');
    expect(fileName).toMatch(/^\d{8}_\d{6}_en_[a-z0-9]{8}\.wav$/);
  });

  it('应该清理过期文件', async () => {
    // 创建一个旧文件
    const oldDate = new Date(Date.now() - 100 * 24 * 60 * 60 * 1000); // 100 天前
    const oldFileName = `20250101_120000_zh_abcd1234.wav`;
    const oldFilePath = path.join(testAudioPath, '2025', '01', '01', oldFileName);

    fs.mkdirSync(path.dirname(oldFilePath), { recursive: true });
    fs.writeFileSync(oldFilePath, 'old audio');

    // 修改文件的 mtime 为过去的时间
    fs.utimesSync(oldFilePath, oldDate, oldDate);

    // 清理
    const deletedCount = await manager.cleanupOldFiles(90);
    expect(deletedCount).toBe(1);
    expect(fs.existsSync(oldFilePath)).toBe(false);
  });
});
