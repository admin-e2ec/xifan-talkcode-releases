import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vitest 配置 - 渲染进程和 React 组件测试
 *
 * 用于测试 React 组件、hooks 和前端工具函数
 * 主进程测试使用 vitest.config.main.ts
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    // 使用 jsdom 环境模拟浏览器
    environment: 'jsdom',

    // 启用全局变量 (describe, it, expect)
    globals: true,

    // 测试文件匹配模式 - 包括 src 子目录中的测试
    include: [
      'src/**/*.test.{ts,tsx}',
      'tests/**/*.test.{ts,tsx}',
    ],

    // 排除 main-process 测试、Node.js 环境测试和 node_modules
    exclude: [
      'tests/main-process/**',
      'tests/memory.test.ts',
      'tests/dictionary.test.ts',
      'tests/semantic-search.test.ts',
      'tests/hybrid-search.test.ts',
      'tests/integration.test.ts',
      'node_modules/**',
      '**/node_modules/**',
    ],

    // Setup 文件 - 配置 jest-dom 和 mocks
    setupFiles: ['./tests/setup.ts'],

    // 测试超时
    testTimeout: 10000,

    // 覆盖率配置
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage/renderer',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'node_modules/**',
        'src/**/*.test.{ts,tsx}',
        'src/**/tests/**',
        '**/*.d.ts',
      ],
    },
  },
});
