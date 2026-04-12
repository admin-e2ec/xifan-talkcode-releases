const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { app } = require("electron");

const DB_VERSION = 2; // 数据库版本：从 1 升级到 2

class DatabaseManager {
  constructor() {
    this.db = null;
    this.initDatabase();
  }

  initDatabase() {
    try {
      const dbFileName =
        process.env.NODE_ENV === "development" ? "transcriptions-dev.db" : "transcriptions.db";

      const dbPath = path.join(app.getPath("userData"), dbFileName);

      this.db = new Database(dbPath);

      this.db.exec(`
        CREATE TABLE IF NOT EXISTS transcriptions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          text TEXT NOT NULL,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      this.db.exec(`
        CREATE TABLE IF NOT EXISTS custom_dictionary (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word TEXT NOT NULL UNIQUE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 运行数据库迁移
      this.migrateDatabase();

      return true;
    } catch (error) {
      console.error("Database initialization failed:", error.message);
      throw error;
    }
  }

  migrateDatabase() {
    try {
      // 获取当前数据库版本
      const versionRow = this.db.prepare("PRAGMA user_version").get();
      const currentVersion = versionRow ? versionRow.user_version : 0;

      console.log(`Database current version: ${currentVersion}, target version: ${DB_VERSION}`);

      if (currentVersion < DB_VERSION) {
        console.log("Running database migration...");

        // 备份现有数据
        try {
          this.db.exec(`
            CREATE TABLE IF NOT EXISTS transcriptions_backup AS
            SELECT * FROM transcriptions
          `);
          console.log("✅ Backup created: transcriptions_backup");
        } catch (e) {
          console.log("ℹ️  Backup already exists or not needed");
        }

        if (currentVersion < 2) {
          // 迁移到版本 2：添加元数据字段
          console.log("Migrating to version 2: Adding metadata fields...");

          try {
            this.db.exec('ALTER TABLE transcriptions ADD COLUMN source TEXT DEFAULT "unknown"');
            console.log("  ✓ Added column: source");
          } catch (e) {
            console.log("  ℹ️  Column source already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN model TEXT");
            console.log("  ✓ Added column: model");
          } catch (e) {
            console.log("  ℹ️  Column model already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN duration_seconds REAL");
            console.log("  ✓ Added column: duration_seconds");
          } catch (e) {
            console.log("  ℹ️  Column duration_seconds already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN max_volume REAL");
            console.log("  ✓ Added column: max_volume");
          } catch (e) {
            console.log("  ℹ️  Column max_volume already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN processing_time_ms INTEGER");
            console.log("  ✓ Added column: processing_time_ms");
          } catch (e) {
            console.log("  ℹ️  Column processing_time_ms already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN language TEXT");
            console.log("  ✓ Added column: language");
          } catch (e) {
            console.log("  ℹ️  Column language already exists");
          }

          try {
            this.db.exec("ALTER TABLE transcriptions ADD COLUMN agent_processed INTEGER DEFAULT 0");
            console.log("  ✓ Added column: agent_processed");
          } catch (e) {
            console.log("  ℹ️  Column agent_processed already exists");
          }

          // 创建标签表
          this.db.exec(`
            CREATE TABLE IF NOT EXISTS tags (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              name TEXT NOT NULL UNIQUE,
              color TEXT,
              created_at TEXT DEFAULT (datetime('now'))
            )
          `);
          console.log("  ✓ Created table: tags");

          // 创建转录-标签关联表
          this.db.exec(`
            CREATE TABLE IF NOT EXISTS transcription_tags (
              transcription_id INTEGER NOT NULL,
              tag_id INTEGER NOT NULL,
              created_at TEXT DEFAULT (datetime('now')),
              PRIMARY KEY (transcription_id, tag_id),
              FOREIGN KEY (transcription_id) REFERENCES transcriptions(id) ON DELETE CASCADE,
              FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
            )
          `);
          console.log("  ✓ Created table: transcription_tags");

          console.log("✅ Migration to version 2 completed");
        }

        // 更新数据库版本号
        this.db.exec(`PRAGMA user_version = ${DB_VERSION}`);
        console.log(`✅ Database migrated to version ${DB_VERSION}`);
      } else {
        console.log("✅ Database is up to date");
      }
    } catch (error) {
      console.error("❌ Database migration failed:", error.message);
      throw error;
    }
  }

  saveTranscription(text, metadata = {}) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }

      const {
        source = "unknown",
        model = null,
        duration_seconds = null,
        max_volume = null,
        processing_time_ms = null,
        language = null,
        agent_processed = 0,
        tags = [], // 标签 ID 数组
      } = metadata;

      // 插入转录记录
      const stmt = this.db.prepare(`
        INSERT INTO transcriptions (
          text, source, model, duration_seconds, max_volume,
          processing_time_ms, language, agent_processed
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = stmt.run(
        text,
        source,
        model,
        duration_seconds,
        max_volume,
        processing_time_ms,
        language,
        agent_processed ? 1 : 0
      );

      const transcriptionId = result.lastInsertRowid;

      // 保存标签关联
      if (tags && tags.length > 0) {
        const tagStmt = this.db.prepare(`
          INSERT INTO transcription_tags (transcription_id, tag_id)
          VALUES (?, ?)
        `);

        for (const tagId of tags) {
          tagStmt.run(transcriptionId, tagId);
        }
      }

      // 获取完整的转录记录（包含元数据）
      const fetchStmt = this.db.prepare("SELECT * FROM transcriptions WHERE id = ?");
      const transcription = fetchStmt.get(transcriptionId);

      console.log(`💾 Transcription saved with ID: ${transcriptionId} (source: ${source}, model: ${model || "N/A"})`);

      return { id: transcriptionId, success: true, transcription };
    } catch (error) {
      console.error("Error saving transcription:", error.message);
      throw error;
    }
  }

  getTranscriptions(limit = 50) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("SELECT * FROM transcriptions ORDER BY timestamp DESC LIMIT ?");
      const transcriptions = stmt.all(limit);
      return transcriptions;
    } catch (error) {
      console.error("Error getting transcriptions:", error.message);
      throw error;
    }
  }

  clearTranscriptions() {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("DELETE FROM transcriptions");
      const result = stmt.run();
      return { cleared: result.changes, success: true };
    } catch (error) {
      console.error("Error clearing transcriptions:", error.message);
      throw error;
    }
  }

  deleteTranscription(id) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("DELETE FROM transcriptions WHERE id = ?");
      const result = stmt.run(id);
      console.log(`🗑️ Deleted transcription ${id}, affected rows: ${result.changes}`);
      return { success: result.changes > 0, id };
    } catch (error) {
      console.error("❌ Error deleting transcription:", error);
      throw error;
    }
  }

  getDictionary() {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("SELECT word FROM custom_dictionary ORDER BY id ASC");
      const rows = stmt.all();
      return rows.map((row) => row.word);
    } catch (error) {
      console.error("Error getting dictionary:", error.message);
      throw error;
    }
  }

  setDictionary(words) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const transaction = this.db.transaction((wordList) => {
        this.db.prepare("DELETE FROM custom_dictionary").run();
        const insert = this.db.prepare("INSERT OR IGNORE INTO custom_dictionary (word) VALUES (?)");
        for (const word of wordList) {
          const trimmed = typeof word === "string" ? word.trim() : "";
          if (trimmed) {
            insert.run(trimmed);
          }
        }
      });
      transaction(words);
      return { success: true };
    } catch (error) {
      console.error("Error setting dictionary:", error.message);
      throw error;
    }
  }

  // ==================== 标签管理函数 ====================

  createTag(name, color = null) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("INSERT INTO tags (name, color) VALUES (?, ?)");
      const result = stmt.run(name, color);
      console.log(`🏷️  Created tag: ${name} (ID: ${result.lastInsertRowid})`);
      return { id: result.lastInsertRowid, success: true };
    } catch (error) {
      console.error("Error creating tag:", error.message);
      throw error;
    }
  }

  getAllTags() {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare("SELECT * FROM tags ORDER BY name");
      return stmt.all();
    } catch (error) {
      console.error("Error getting tags:", error.message);
      throw error;
    }
  }

  addTagToTranscription(transcriptionId, tagId) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare(`
        INSERT OR IGNORE INTO transcription_tags (transcription_id, tag_id)
        VALUES (?, ?)
      `);
      const result = stmt.run(transcriptionId, tagId);
      console.log(`🏷️  Added tag ${tagId} to transcription ${transcriptionId}`);
      return { success: true, changes: result.changes };
    } catch (error) {
      console.error("Error adding tag to transcription:", error.message);
      throw error;
    }
  }

  removeTagFromTranscription(transcriptionId, tagId) {
    try {
      if (!this.db) {
        throw new Error("Database not initialized");
      }
      const stmt = this.db.prepare(`
        DELETE FROM transcription_tags
        WHERE transcription_id = ? AND tag_id = ?
      `);
      const result = stmt.run(transcriptionId, tagId);
      console.log(`🗑️  Removed tag ${tagId} from transcription ${transcriptionId}`);
      return { success: true, changes: result.changes };
    } catch (error) {
      console.error("Error removing tag from transcription:", error.message);
      throw error;
    }
  }

  cleanup() {
    console.log("Starting database cleanup...");
    try {
      const dbPath = path.join(
        app.getPath("userData"),
        process.env.NODE_ENV === "development" ? "transcriptions-dev.db" : "transcriptions.db"
      );
      if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
        console.log("✅ Database file deleted:", dbPath);
      }
    } catch (error) {
      console.error("❌ Error deleting database file:", error);
    }
  }
}

module.exports = DatabaseManager;
