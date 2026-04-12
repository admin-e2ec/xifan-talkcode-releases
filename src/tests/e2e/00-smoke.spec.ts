import { test, expect, _electron as electron } from '@playwright/test';
import path from 'path';

/**
 * Smoke test to verify Electron can launch
 */

test('should launch Electron app', async () => {
  const appPath = path.resolve(__dirname, '..', '..');
  const mainPath = path.join(appPath, 'main.js');
  console.log('Main path:', mainPath);
  console.log('package.json exists:', require('fs').existsSync(path.join(appPath, 'package.json')));

  const electronApp = await electron.launch({
    args: [mainPath],
    env: {
      ...process.env,
      NODE_ENV: 'test',
      E2E_TESTING: 'true',
    },
    timeout: 30000,
  });

  console.log('Electron launched successfully!');

  // Wait a bit for windows to appear
  await new Promise(resolve => setTimeout(resolve, 3000));

  const windows = electronApp.windows();
  console.log('Number of windows:', windows.length);
  expect(windows.length).toBeGreaterThan(0);

  // Force close - kill process tree to avoid teardown timeout
  const pid = electronApp.process().pid;
  try {
    await Promise.race([
      electronApp.close(),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
  } finally {
    try {
      process.kill(pid!, 'SIGKILL');
    } catch {
      // Already dead
    }
  }
});
