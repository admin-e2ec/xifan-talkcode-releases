import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export class AudioStorageManager {
  private basePath: string;

  constructor(basePath?: string) {
    this.basePath = basePath || path.join(
      process.env.HOME || process.env.USERPROFILE || '',
      '.xifan-talkcode',
      'audio'
    );
  }

  ensureDirectoryExists(): void {
    if (!fs.existsSync(this.basePath)) {
      fs.mkdirSync(this.basePath, { recursive: true });
    }
  }

  generateFileName(language: 'zh' | 'ja' | 'en'): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = now.toISOString().slice(11, 19).replace(/:/g, '');
    const uuid = crypto.randomBytes(4).toString('hex');
    return `${dateStr}_${timeStr}_${language}_${uuid}.wav`;
  }

  async saveAudioFile(
    audioBuffer: Buffer,
    language: 'zh' | 'ja' | 'en'
  ): Promise<string> {
    const now = new Date();
    const year = now.getFullYear().toString();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');

    const dirPath = path.join(this.basePath, year, month, day);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const fileName = this.generateFileName(language);
    const filePath = path.join(dirPath, fileName);

    await fs.promises.writeFile(filePath, audioBuffer);

    return filePath;
  }

  async cleanupOldFiles(retentionDays: number): Promise<number> {
    const cutoffDate = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    let deletedCount = 0;

    const walkDir = (dir: string): void => {
      if (!fs.existsSync(dir)) return;

      const files = fs.readdirSync(dir);

      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
          walkDir(filePath);
          // 删除空目录
          if (fs.readdirSync(filePath).length === 0) {
            fs.rmdirSync(filePath);
          }
        } else if (stat.isFile()) {
          // 检查文件是否过期
          if (stat.mtime < cutoffDate) {
            fs.unlinkSync(filePath);
            deletedCount++;
          }
        }
      });
    };

    walkDir(this.basePath);
    return deletedCount;
  }

  async getStorageSize(): Promise<number> {
    let totalSize = 0;

    const walkDir = (dir: string): void => {
      if (!fs.existsSync(dir)) return;

      const files = fs.readdirSync(dir);

      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
          walkDir(filePath);
        } else if (stat.isFile()) {
          totalSize += stat.size;
        }
      });
    };

    walkDir(this.basePath);
    return totalSize;
  }
}
