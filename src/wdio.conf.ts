import path from 'path';
import os from 'os';
import fs from 'fs';
import type { Options } from '@wdio/types';

// Create a unique temp directory for each test run
const testUserDataDir = path.join(
  os.tmpdir(),
  `xifan-talkcode-e2e-${Date.now()}`,
);

// Determine app binary path based on platform and architecture
function getAppBinaryPath(): string {
  const platform = os.platform();
  const arch = os.arch();
  const distDir = path.join(__dirname, 'dist');

  if (platform === 'darwin') {
    const macDir = arch === 'arm64' ? 'mac-arm64' : 'mac';
    return path.join(
      distDir,
      macDir,
      'XiFan TalkCode.app',
      'Contents',
      'MacOS',
      'XiFan TalkCode',
    );
  } else if (platform === 'win32') {
    return path.join(distDir, 'win-unpacked', 'XiFan TalkCode.exe');
  } else {
    return path.join(distDir, 'linux-unpacked', 'xifan-talkcode');
  }
}

export const config: Options.Testrunner = {
  runner: 'local',
  autoCompileOpts: {
    tsNodeOpts: {
      project: './tsconfig.json',
    },
  },

  specs: ['./tests/e2e-wdio/**/*.spec.ts'],
  exclude: [],

  maxInstances: 1,
  capabilities: [
    {
      browserName: 'electron',
      'wdio:electronServiceOptions': {
        appEntryPoint: path.join(__dirname, 'main.js'),
        appArgs: [],
      },
    },
  ],

  logLevel: 'info',
  bail: 0,
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,

  services: ['electron'],
  framework: 'mocha',
  reporters: ['spec'],

  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
  },

  afterSession: async () => {
    // Clean up temp user data directory
    try {
      fs.rmSync(testUserDataDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
  },
};
