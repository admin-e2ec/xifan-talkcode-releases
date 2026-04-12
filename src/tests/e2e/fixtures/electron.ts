import { test as base, _electron as electron, ElectronApplication, Page } from '@playwright/test';
import path from 'path';

/**
 * Electron test fixtures for XiFan TalkCode
 *
 * Launches Electron in dev mode (main.js) for E2E testing.
 * Requires `vite build` to have been run so the renderer content exists.
 *
 * Provides:
 * - electronApp: Running Electron application instance
 * - controlPanelPage: Control Panel window (1200x800)
 * - dictationPanelPage: Dictation Panel window (96x96)
 */

type TestFixtures = {
  electronApp: ElectronApplication;
  controlPanelPage: Page;
  dictationPanelPage: Page | null;
};

export const test = base.extend<TestFixtures>({
  electronApp: async ({}, use) => {
    const appPath = path.resolve(__dirname, '..', '..', '..');
    const mainPath = path.join(appPath, 'main.js');

    console.log('Launching Electron from:', mainPath);

    const app = await electron.launch({
      args: [mainPath],
      env: {
        ...process.env,
        NODE_ENV: 'test',
        E2E_TESTING: 'true',
      },
      timeout: 30000,
    });

    // Wait for app to be ready
    await app.evaluate(async ({ app }) => {
      await app.whenReady();
    });

    // Wait for windows to initialize their content
    await new Promise((r) => setTimeout(r, 3000));

    const windows = app.windows();
    console.log('Windows after launch:', windows.length);
    for (const w of windows) {
      console.log('  Window URL:', w.url());
    }

    await use(app);

    // Force close - kill the process tree if graceful close hangs
    try {
      const pid = app.process().pid;
      await Promise.race([
        app.close(),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
      // Force kill if still running
      try {
        process.kill(pid!, 'SIGKILL');
      } catch {
        // Already dead, ignore
      }
    } catch {
      // App already closed
    }
  },

  controlPanelPage: async ({ electronApp }, use) => {
    // Find Control Panel among existing windows (both windows are created
    // before the fixture runs, so waitForEvent('window') would never fire).
    // Poll briefly in case windows are still loading their URLs.
    let controlPanel: Page | undefined;
    for (let i = 0; i < 30; i++) {
      const windows = electronApp.windows();
      controlPanel = windows.find((w) => {
        const url = w.url();
        return url.includes('panel=true') || url.includes('control');
      });
      if (controlPanel) break;
      await new Promise((r) => setTimeout(r, 500));
    }

    if (!controlPanel) {
      const windows = electronApp.windows();
      console.log('Available window URLs:', windows.map((w) => w.url()));
      throw new Error('Control Panel window not found');
    }

    await controlPanel.waitForLoadState('domcontentloaded');
    await use(controlPanel);
  },

  dictationPanelPage: async ({ electronApp }, use) => {
    try {
      const windows = electronApp.windows();
      const dictationWindow = windows.find(
        (w) => !w.url().includes('panel=true') && !w.url().includes('control')
      );

      await use(dictationWindow || null);
    } catch {
      await use(null);
    }
  },
});

export { expect } from '@playwright/test';
