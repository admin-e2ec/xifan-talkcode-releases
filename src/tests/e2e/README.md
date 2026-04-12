# XiFan TalkCode E2E Tests

End-to-end automated UI tests for XiFan TalkCode using Playwright.

## 🎯 Test Coverage

### 1. EULA Flow (`01-eula.spec.ts`)
- ✅ EULA display on first launch
- ✅ Accept EULA functionality
- ✅ Decline EULA with confirmation
- ✅ EULA persistence (not shown on subsequent launches)
- ✅ Multi-language support

### 2. Onboarding Flow (`02-onboarding.spec.ts`)
- ✅ 4-step onboarding process
  - Service selection (Whisper/Parakeet/Cloud)
  - Model configuration
  - Hotkey setup
  - Permissions (Microphone, Accessibility)
- ✅ Navigation (Next/Back buttons)
- ✅ Form validation
- ✅ Progress persistence

### 3. Settings Panel (`03-settings.spec.ts`)
- ✅ Settings navigation
- ✅ STT service configuration
- ✅ Model download and selection
- ✅ Hotkey customization
- ✅ Dark mode toggle
- ✅ Language switching
- ✅ Reset to defaults

### 4. Voice Recording (TODO)
- Recording start/stop
- Audio visualization
- Transcription display
- Text insertion

## 📦 Installation

```bash
# Install Playwright and dependencies
npm install --save-dev @playwright/test @types/node

# Install Playwright browsers (not needed for Electron)
npx playwright install
```

## 🚀 Running Tests

### Run all E2E tests
```bash
npm run test:e2e
```

### Run specific test file
```bash
npx playwright test tests/e2e/01-eula.spec.ts
```

### Run tests with UI mode (interactive debugging)
```bash
npm run test:e2e:ui
```

### Run tests in headed mode (see Electron windows)
```bash
npx playwright test --headed
```

### Generate HTML report
```bash
npm run test:e2e:report
```

## 🐛 Debugging

### Debug mode
```bash
npx playwright test --debug
```

### VSCode debugging
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Playwright E2E Tests",
  "program": "${workspaceFolder}/node_modules/.bin/playwright",
  "args": ["test", "--headed"],
  "console": "integratedTerminal"
}
```

### Screenshots on failure
Screenshots are automatically captured on test failures and saved to:
```
test-results/artifacts/
```

### Trace viewer
View detailed trace of failed tests:
```bash
npx playwright show-trace test-results/trace.zip
```

## 📝 Writing Tests

### Basic test structure
```typescript
import { test, expect } from './fixtures/electron';

test.describe('Feature Name', () => {
  test.beforeEach(async ({ controlPanelPage }) => {
    // Setup before each test
  });

  test('should do something', async ({ controlPanelPage }) => {
    // Test implementation
    await expect(controlPanelPage.locator('text=Something')).toBeVisible();
  });
});
```

### Using fixtures
- `electronApp`: Electron application instance
- `controlPanelPage`: Control Panel window (1200x800)
- `dictationPanelPage`: Dictation Panel window (96x96, may be null during onboarding)

### Helper functions
```typescript
import { skipEULA, skipOnboarding, clearLocalStorage } from './helpers/localStorage';

// Skip EULA in tests
await skipEULA(controlPanelPage);

// Skip onboarding in tests
await skipOnboarding(controlPanelPage);

// Clear all localStorage
await clearLocalStorage(controlPanelPage);
```

## 🔧 Configuration

Edit `playwright.config.ts` to customize:
- Test timeout
- Parallel execution
- Reporters
- Screenshot/video settings

## 📊 CI/CD Integration

### GitHub Actions
```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: test-results/
```

## 🎓 Best Practices

1. **Test Isolation**: Each test should be independent
2. **Descriptive Names**: Use clear, descriptive test names
3. **Wait for Elements**: Always wait for elements before interacting
4. **Use data-testid**: Prefer `data-testid` selectors over text
5. **Clean State**: Reset app state before each test
6. **Avoid Timeouts**: Use `waitFor*` methods instead of `waitForTimeout`

## 📚 Resources

- [Playwright Documentation](https://playwright.dev)
- [Electron Testing Guide](https://www.electronjs.org/docs/latest/tutorial/automated-testing)
- [Best Practices](https://playwright.dev/docs/best-practices)
