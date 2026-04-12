const fs = require("fs");
const path = require("path");
const os = require("os");
const { app } = require("electron");

class AppUtils {
  static getCacheBaseDir() {
    return path.join(os.homedir(), ".cache", "xifan-talkcode");
  }

  static getDbPath() {
    return path.join(
      app.getPath("userData"),
      process.env.NODE_ENV === "development" ? "transcriptions-dev.db" : "transcriptions.db"
    );
  }

  static getEnvPath() {
    return path.join(app.getPath("userData"), ".env");
  }

  /**
   * Check if existing user data exists on disk.
   * Returns details about what was found so the UI can show specifics.
   */
  static checkExistingUserData() {
    const found = {
      hasData: false,
      database: false,
      envFile: false,
      whisperModels: [],
      parakeetModels: [],
      llmModels: [],
    };

    // Check database
    try {
      const dbPath = this.getDbPath();
      if (fs.existsSync(dbPath)) {
        const stats = fs.statSync(dbPath);
        if (stats.size > 0) {
          found.database = true;
          found.hasData = true;
        }
      }
    } catch {
      // ignore
    }

    // Check .env file (contains API keys)
    try {
      const envPath = this.getEnvPath();
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, "utf-8").trim();
        if (content.length > 0) {
          found.envFile = true;
          found.hasData = true;
        }
      }
    } catch {
      // ignore
    }

    // Check whisper models
    try {
      const whisperDir = path.join(this.getCacheBaseDir(), "whisper-models");
      if (fs.existsSync(whisperDir)) {
        const files = fs.readdirSync(whisperDir).filter((f) => f.endsWith(".bin"));
        if (files.length > 0) {
          found.whisperModels = files;
          found.hasData = true;
        }
      }
    } catch {
      // ignore
    }

    // Check parakeet models
    try {
      const parakeetDir = path.join(this.getCacheBaseDir(), "parakeet-models");
      if (fs.existsSync(parakeetDir)) {
        const entries = fs.readdirSync(parakeetDir);
        if (entries.length > 0) {
          found.parakeetModels = entries;
          found.hasData = true;
        }
      }
    } catch {
      // ignore
    }

    // Check LLM models (llama.cpp GGUF files)
    try {
      const llmDir = path.join(this.getCacheBaseDir(), "models");
      if (fs.existsSync(llmDir)) {
        const files = fs.readdirSync(llmDir).filter((f) => f.endsWith(".gguf"));
        if (files.length > 0) {
          found.llmModels = files;
          found.hasData = true;
        }
      }
    } catch {
      // ignore
    }

    return found;
  }

  /**
   * Full reset: delete all user data including models, database, .env, and localStorage.
   * More comprehensive than cleanup() - also covers parakeet and LLM models.
   */
  static resetAll(mainWindow) {
    console.log("Starting full reset...");

    // Database file deletion
    try {
      const dbPath = this.getDbPath();
      if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
        console.log("✅ Database file deleted:", dbPath);
      }
    } catch (error) {
      console.error("❌ Error deleting database file:", error);
    }

    // Env file deletion
    try {
      const envPath = this.getEnvPath();
      if (fs.existsSync(envPath)) {
        fs.unlinkSync(envPath);
        console.log("✅ .env file deleted:", envPath);
      }
    } catch (error) {
      console.error("❌ Error deleting .env file:", error);
    }

    // Delete all model cache directories
    const cacheBase = this.getCacheBaseDir();
    const modelDirs = ["whisper-models", "parakeet-models", "models"];
    for (const dir of modelDirs) {
      try {
        const dirPath = path.join(cacheBase, dir);
        if (fs.existsSync(dirPath)) {
          fs.rmSync(dirPath, { recursive: true, force: true });
          console.log(`✅ ${dir} deleted:`, dirPath);
        }
      } catch (error) {
        console.error(`❌ Error deleting ${dir}:`, error);
      }
    }

    // Clear localStorage (both control panel and main window)
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents
        .executeJavaScript("localStorage.clear()")
        .then(() => console.log("✅ Local storage cleared"))
        .catch((error) => console.error("❌ Error clearing local storage:", error));
    }

    // Also clear the control panel window's localStorage
    const { BrowserWindow } = require("electron");
    for (const win of BrowserWindow.getAllWindows()) {
      if (win !== mainWindow && !win.isDestroyed()) {
        win.webContents
          .executeJavaScript("localStorage.clear()")
          .catch(() => {});
      }
    }

    console.log("Full reset completed.");
  }

  static cleanup(mainWindow) {
    console.log("Starting cleanup process...");

    // Database file deletion
    try {
      const dbPath = this.getDbPath();
      if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
        console.log("✅ Database file deleted:", dbPath);
      }
    } catch (error) {
      console.error("❌ Error deleting database file:", error);
    }

    // Local storage clearing
    if (mainWindow && mainWindow.webContents) {
      mainWindow.webContents
        .executeJavaScript("localStorage.clear()")
        .then(() => {
          console.log("✅ Local storage cleared");
        })
        .catch((error) => {
          console.error("❌ Error clearing local storage:", error);
        });
    }

    // Local Whisper model deletion
    try {
      const modelCacheDir = path.join(this.getCacheBaseDir(), "whisper-models");
      if (fs.existsSync(modelCacheDir)) {
        fs.rmSync(modelCacheDir, { recursive: true, force: true });
        console.log("✅ Local Whisper models deleted:", modelCacheDir);
      }
    } catch (error) {
      console.error("❌ Error deleting Whisper models:", error);
    }

    // Permissions instruction
    console.log(
      "ℹ️ Please manually remove accessibility and microphone permissions via System Preferences if needed."
    );

    // Env file deletion
    try {
      const envPath = this.getEnvPath();
      if (fs.existsSync(envPath)) {
        fs.unlinkSync(envPath);
        console.log("✅ .env file deleted:", envPath);
      }
    } catch (error) {
      console.error("❌ Error deleting .env file:", error);
    }

    console.log("Cleanup process completed.");
  }
}

module.exports = AppUtils;
