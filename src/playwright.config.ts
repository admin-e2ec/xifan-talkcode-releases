import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for XiFan TalkCode E2E tests
 *
 * Tests are designed for Electron apps with the following architecture:
 * - Main window: 96x96 dictation panel (floating overlay)
 * - Control Panel: 1200x800 settings/configuration window
 *
 * Test strategy:
 * 1. EULA acceptance flow
 * 2. Onboarding flow (4 steps)
 * 3. Settings configuration
 * 4. Voice recording UI interactions
 */

export default defineConfig({
  testDir: './tests/e2e',

  // Maximum time one test can run
  timeout: process.env.CI ? 30 * 1000 : 60 * 1000,

  // Test execution settings
  fullyParallel: false, // Run tests sequentially for Electron app stability
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1, // Single worker for Electron app tests

  // Global setup timeout (Electron launch)
  globalTimeout: process.env.CI ? 5 * 60 * 1000 : 10 * 60 * 1000,

  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'test-results/html' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list'],
  ],

  // Output directory for test artifacts
  outputDir: 'test-results/artifacts',

  use: {
    // Base URL for Electron app (dev server)
    baseURL: 'http://localhost:5173',

    // Collect trace on first retry
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video recording
    video: 'retain-on-failure',

    // Viewport (for renderer process)
    viewport: { width: 1200, height: 800 },
  },

  // Electron-specific configuration
  projects: [
    {
      name: 'electron',
      use: {
        ...devices['Desktop Chrome'],
        // Electron app will be launched via custom test fixtures
      },
    },
  ],

  // Web server for development mode tests
  webServer: process.env.E2E_START_DEV_SERVER === 'true' ? {
    command: 'npm run dev:renderer',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  } : undefined,
});
