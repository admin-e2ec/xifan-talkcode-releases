import { defineConfig } from 'vitest/config';
import path from 'path';

/**
 * Vitest 配置 - Electron 主进程测试
 *
 * 专用于测试主进程代码，包括：
 * - 数据库操作 (better-sqlite3)
 * - IPC 处理器
 * - 文件系统操作
 * - Electron 模块
 */
export default defineConfig({
  test: {
    // 使用 node 环境而非 jsdom（主进程是 Node.js 环境）
    environment: 'node',

    // 测试文件匹配模式
    include: ['tests/main-process/**/*.test.ts'],

    // 全局变量
    globals: true,

    // 测试超时时间（毫秒）
    testTimeout: 10000,

    // 隔离测试文件
    isolate: true,

    // 覆盖率配置
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage/main-process',
      include: ['src/helpers/**/*.js', 'src/helpers/**/*.ts'],
      exclude: [
        'node_modules/**',
        'tests/**',
        '**/*.d.ts',
        '**/*.test.ts',
      ],
    },

    // 路径别名
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@helpers': path.resolve(__dirname, './src/helpers'),
    },

    // 模拟模块设置
    deps: {
      interopDefault: true,
    },
  },
});
