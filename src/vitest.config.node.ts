import { defineConfig } from 'vitest/config';
import path from 'path';

/**
 * Vitest 配置 - Node.js 环境测试
 *
 * 用于测试需要 Node.js 原生模块的功能，包括：
 * - 语义搜索 (embedding.ts) - 需要 @xenova/transformers
 * - 词典管理 (dictionary.ts) - 需要文件系统访问
 * - 内存管理 (memory.ts) - 需要 better-sqlite3
 * - 混合搜索 - 需要 ML 模型
 * - 集成测试 - 需要完整 Node.js 环境
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    // 使用 Node.js 环境（非 jsdom）
    environment: 'node',

    // 启用全局变量 (describe, it, expect)
    globals: true,

    // 测试文件匹配模式 - 只包含需要 Node.js 环境的测试
    include: [
      'tests/memory.test.ts',
      'tests/dictionary.test.ts',
      'tests/semantic-search.test.ts',
      'tests/hybrid-search.test.ts',
      'tests/integration.test.ts',
    ],

    // 排除项
    exclude: [
      'node_modules/**',
      '**/node_modules/**',
    ],

    // 测试超时时间（ML 模型加载可能需要较长时间）
    testTimeout: 60000,

    // 隔离测试文件
    isolate: true,

    // 覆盖率配置
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage/node',
      include: [
        'src/core/embedding.ts',
        'src/core/dictionary.ts',
        'src/core/memory.ts',
      ],
      exclude: [
        'node_modules/**',
        'tests/**',
        '**/*.d.ts',
        '**/*.test.ts',
      ],
    },

    // 模块解析设置
    deps: {
      interopDefault: true,
    },
  },
});
