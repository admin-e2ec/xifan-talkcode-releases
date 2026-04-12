/**
 * Vitest setup file for React component tests
 *
 * 配置 Jest DOM matchers 和全局 mock
 */

import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
// 直接导入 @testing-library/jest-dom 以自动扩展 expect
import '@testing-library/jest-dom/vitest';

// Mock localStorage for tests
class LocalStorageMock implements Storage {
  private store: Record<string, string> = {};

  clear() {
    this.store = {};
  }

  getItem(key: string): string | null {
    return this.store[key] || null;
  }

  setItem(key: string, value: string) {
    this.store[key] = String(value);
  }

  removeItem(key: string) {
    delete this.store[key];
  }

  get length(): number {
    return Object.keys(this.store).length;
  }

  key(index: number): string | null {
    const keys = Object.keys(this.store);
    return keys[index] || null;
  }
}

// Create a single instance to share across all tests
const mockStorage = new LocalStorageMock();

// Setup localStorage mock immediately (not in beforeAll)
// This ensures localStorage is available when modules are imported
Object.defineProperty(global, 'localStorage', {
  value: mockStorage,
  writable: true,
  configurable: true,
});

// Also set on globalThis for maximum compatibility
Object.defineProperty(globalThis, 'localStorage', {
  value: mockStorage,
  writable: true,
  configurable: true,
});

// Cleanup after each test
afterEach(() => {
  cleanup();
  mockStorage.clear();
  vi.clearAllMocks();
});
