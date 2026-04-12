import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { EmbeddingService } from './embedding';

export interface VoiceInput {
  id?: number;
  timestamp: Date;
  language: 'zh' | 'ja' | 'en';
  audioPath: string;
  audioDuration: number;
  audioSize: number;
  recognizedText: string;
  correctedText?: string;
  confidence: number;
  context?: string;
  embedding?: Buffer;
  indexedAt?: Date;
}

export interface SearchResult {
  id: number;
  timestamp: Date;
  language: string;
  recognizedText: string;
  correctedText?: string;
  confidence: number;
  score: number;
}

export class MemoryManager {
  private db: Database.Database;
  private dbPath: string;
  private embeddingService: EmbeddingService;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(
      os.homedir(),
      '.xifan-talkcode',
      'database',
      'memory.db'
    );
    this.embeddingService = new EmbeddingService();
  }

  async initialize(): Promise<void> {
    // 确保目录存在
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // 打开数据库
    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');

    // 创建表
    this.createTables();
    this.createTriggers();

    // 初始化嵌入服务
    await this.embeddingService.initialize();
  }

  private createTables(): void {
    // voice_inputs 表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS voice_inputs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        language TEXT NOT NULL CHECK(language IN ('zh', 'ja', 'en')),
        audio_path TEXT NOT NULL,
        audio_duration REAL NOT NULL,
        audio_size INTEGER NOT NULL,
        recognized_text TEXT NOT NULL,
        corrected_text TEXT,
        confidence REAL NOT NULL,
        context TEXT,
        embedding BLOB,
        indexed_at DATETIME
      );
    `);

    // 索引
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON voice_inputs(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_language ON voice_inputs(language);
    `);

    // FTS5 全文搜索表 (使用 unicode61 支持 CJK)
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS voice_inputs_fts USING fts5(
        recognized_text,
        corrected_text,
        content='voice_inputs',
        content_rowid='id',
        tokenize='unicode61 remove_diacritics 0'
      );
    `);

    // audio_storage_config 表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS audio_storage_config (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    // 初始化配置
    const config = this.db.prepare('SELECT COUNT(*) as count FROM audio_storage_config').get() as { count: number };
    if (config.count === 0) {
      const insert = this.db.prepare('INSERT INTO audio_storage_config (key, value) VALUES (?, ?)');
      insert.run('audio_path', path.join(os.homedir(), '.xifan-talkcode', 'audio'));
      insert.run('audio_retention_days', '90');
      insert.run('auto_cleanup', 'true');
      insert.run('compression_enabled', 'false');
      insert.run('max_storage_gb', '10');
    }

    // stt_training_samples 表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS stt_training_samples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        voice_input_id INTEGER NOT NULL,
        audio_path TEXT NOT NULL,
        original_text TEXT NOT NULL,
        corrected_text TEXT NOT NULL,
        improvement_type TEXT CHECK(improvement_type IN (
          'punctuation', 'terminology', 'grammar', 'context'
        )),
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        exported BOOLEAN NOT NULL DEFAULT 0,
        FOREIGN KEY (voice_input_id) REFERENCES voice_inputs(id) ON DELETE CASCADE
      );
    `);

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_exported ON stt_training_samples(exported);
    `);
  }

  private createTriggers(): void {
    // FTS5 同步触发器
    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS voice_inputs_ai AFTER INSERT ON voice_inputs BEGIN
        INSERT INTO voice_inputs_fts(rowid, recognized_text, corrected_text)
        VALUES (new.id, new.recognized_text, new.corrected_text);
      END;
    `);

    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS voice_inputs_au AFTER UPDATE ON voice_inputs BEGIN
        UPDATE voice_inputs_fts
        SET recognized_text = new.recognized_text,
            corrected_text = new.corrected_text
        WHERE rowid = new.id;
      END;
    `);

    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS voice_inputs_ad AFTER DELETE ON voice_inputs BEGIN
        DELETE FROM voice_inputs_fts WHERE rowid = old.id;
      END;
    `);
  }

  async getTables(): Promise<string[]> {
    const tables = this.db.prepare(`
      SELECT name FROM sqlite_master WHERE type='table'
    `).all() as { name: string }[];
    return tables.map(t => t.name);
  }

  async insertVoiceInput(input: VoiceInput): Promise<number> {
    const stmt = this.db.prepare(`
      INSERT INTO voice_inputs (
        timestamp, language, audio_path, audio_duration, audio_size,
        recognized_text, corrected_text, confidence, context, embedding, indexed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      input.timestamp.toISOString(),
      input.language,
      input.audioPath,
      input.audioDuration,
      input.audioSize,
      input.recognizedText,
      input.correctedText || null,
      input.confidence,
      input.context || null,
      input.embedding || null,
      input.indexedAt ? input.indexedAt.toISOString() : null
    );

    return result.lastInsertRowid as number;
  }

  async searchByText(query: string, limit: number = 10): Promise<SearchResult[]> {
    // 对于 CJK 字符，使用 LIKE 搜索（FTS5 对中文支持有限）
    // 对于英文，可以使用 FTS5
    const hasCJK = /[\u4e00-\u9fa5\u3040-\u309f\u30a0-\u30ff]/.test(query);

    if (hasCJK) {
      // 使用 LIKE 搜索
      const stmt = this.db.prepare(`
        SELECT
          id,
          timestamp,
          language,
          recognized_text as recognizedText,
          corrected_text as correctedText,
          confidence,
          0 as score
        FROM voice_inputs
        WHERE recognized_text LIKE ? OR corrected_text LIKE ?
        ORDER BY timestamp DESC
        LIMIT ?
      `);

      const likeQuery = `%${query}%`;
      const results = stmt.all(likeQuery, likeQuery, limit) as any[];
      return results.map(r => ({
        id: r.id,
        timestamp: new Date(r.timestamp),
        language: r.language,
        recognizedText: r.recognizedText,
        correctedText: r.correctedText,
        confidence: r.confidence,
        score: r.score
      }));
    } else {
      // 使用 FTS5 搜索英文
      const stmt = this.db.prepare(`
        SELECT
          v.id,
          v.timestamp,
          v.language,
          v.recognized_text as recognizedText,
          v.corrected_text as correctedText,
          v.confidence,
          f.rank as score
        FROM voice_inputs_fts f
        JOIN voice_inputs v ON f.rowid = v.id
        WHERE voice_inputs_fts MATCH ?
        ORDER BY f.rank
        LIMIT ?
      `);

      const results = stmt.all(query, limit) as any[];
      return results.map(r => ({
        id: r.id,
        timestamp: new Date(r.timestamp),
        language: r.language,
        recognizedText: r.recognizedText,
        correctedText: r.correctedText,
        confidence: r.confidence,
        score: r.score
      }));
    }
  }

  async insertVoiceInputWithEmbedding(input: VoiceInput): Promise<number> {
    // 生成语义向量
    const embedding = await this.embeddingService.embed(input.recognizedText);
    const embeddingBuffer = this.embeddingService.serializeEmbedding(embedding);

    return this.insertVoiceInput({
      ...input,
      embedding: embeddingBuffer,
      indexedAt: new Date()
    });
  }

  async semanticSearch(query: string, limit: number = 50): Promise<SearchResult[]> {
    const queryEmbedding = await this.embeddingService.embed(query);

    const stmt = this.db.prepare(`
      SELECT
        id,
        timestamp,
        language,
        recognized_text as recognizedText,
        corrected_text as correctedText,
        confidence,
        embedding
      FROM voice_inputs
      WHERE embedding IS NOT NULL
    `);

    const rows = stmt.all() as any[];

    const scored = rows.map(row => {
      const rowEmbedding = this.embeddingService.deserializeEmbedding(row.embedding);
      const similarity = this.embeddingService.cosineSimilarity(queryEmbedding, rowEmbedding);
      return {
        id: row.id,
        timestamp: new Date(row.timestamp),
        language: row.language,
        recognizedText: row.recognizedText,
        correctedText: row.correctedText,
        confidence: row.confidence,
        score: similarity
      };
    });

    return scored
      .filter(r => r.score > 0.5)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  async hybridSearch(query: string, limit: number = 10): Promise<SearchResult[]> {
    // FTS5 词法搜索 (权重 0.6)
    const ftsResults = await this.searchByText(query, 50);

    // 语义搜索 (权重 0.4)
    const semanticResults = await this.semanticSearch(query, 50);

    // 合并和排序
    const merged = new Map<number, SearchResult>();

    // 归一化 FTS5 分数
    const maxFtsScore = ftsResults.length > 0 ? Math.abs(ftsResults[0].score || 1) : 1;
    ftsResults.forEach(row => {
      const normalizedScore = Math.abs(row.score || 0) / maxFtsScore;
      merged.set(row.id, {
        ...row,
        score: normalizedScore * 0.6
      });
    });

    // 合并语义分数
    semanticResults.forEach(row => {
      const existing = merged.get(row.id);
      if (existing) {
        existing.score += row.score * 0.4;
      } else {
        merged.set(row.id, {
          ...row,
          score: row.score * 0.4
        });
      }
    });

    return Array.from(merged.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
    }
  }
}
