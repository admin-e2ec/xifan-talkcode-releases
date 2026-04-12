# Testing Setup Guide

This document describes how to set up testing for the XiFan TalkCode application.

## Test Framework: Vitest

We use Vitest as our test framework for its excellent TypeScript support and compatibility with Vite.

### Installation

```bash
npm install -D vitest @testing-library/react @testing-library/react-hooks @testing-library/jest-dom jsdom
```

### Configuration

Create `vitest.config.ts` in the project root:

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/dist/',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

Create `src/test/setup.ts`:

```typescript
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock as any;

// Mock navigator.language
Object.defineProperty(window.navigator, 'language', {
  writable: true,
  configurable: true,
  value: 'en-US',
});
```

### Package.json Scripts

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:run": "vitest run"
  }
}
```

## Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage
```

## Test Organization

```
src/
├── hooks/
│   ├── __tests__/
│   │   ├── useSettings.test.ts      # Language detection tests
│   │   ├── useTranslation.test.ts   # i18n tests
│   │   └── ...
│   ├── useSettings.ts
│   └── useTranslation.ts
├── components/
│   ├── __tests__/
│   │   ├── LanguageSelector.test.tsx
│   │   └── ...
│   └── ui/
└── test/
    └── setup.ts
```

## Writing Tests

### Unit Test Example

```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Component or Function Name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  it('should do something', () => {
    // Arrange
    const input = 'test';

    // Act
    const result = someFunction(input);

    // Assert
    expect(result).toBe('expected');
  });
});
```

### Component Test Example

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MyComponent from '../MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('should handle user interaction', () => {
    render(<MyComponent />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    // Assert expected behavior
  });
});
```

## E2E Testing with Playwright

For end-to-end testing of the Electron app:

### Installation

```bash
npm install -D @playwright/test playwright-electron
```

### Configuration

Create `playwright.config.ts`:

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
```

### E2E Test Example

```typescript
import { test, expect, _electron as electron } from '@playwright/test';

test('first-time language setup flow', async () => {
  // Launch Electron app
  const app = await electron.launch({ args: ['.'] });
  const window = await app.firstWindow();

  // Clear localStorage to simulate first-time user
  await window.evaluate(() => localStorage.clear());

  // Reload to trigger first-time flow
  await window.reload();

  // Wait for language welcome toast
  await expect(window.locator('text=语言设置')).toBeVisible({ timeout: 5000 });

  // Verify language is set correctly
  const language = await window.evaluate(() => localStorage.getItem('preferredLanguage'));
  expect(language).toBeTruthy();

  // Close app
  await app.close();
});
```

## Coverage Goals

- **Unit Tests**: 80%+ coverage for critical paths
- **Integration Tests**: All major user flows
- **E2E Tests**: Key user scenarios

## Test Priority

1. **High Priority**
   - Language detection logic
   - First-time user flow
   - Settings persistence

2. **Medium Priority**
   - UI component rendering
   - User interactions

3. **Low Priority**
   - Styling
   - Animations

## CI/CD Integration

Add to `.github/workflows/test.yml`:

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
```

## Best Practices

1. **Test Naming**: Use descriptive names that explain what is being tested
2. **Arrange-Act-Assert**: Follow the AAA pattern in tests
3. **Mock Sparingly**: Only mock external dependencies
4. **Test Behavior**: Focus on user-facing behavior, not implementation details
5. **Keep Tests Simple**: Each test should verify one thing
6. **Use Test IDs**: Add `data-testid` attributes for complex queries

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Playwright Documentation](https://playwright.dev/)
