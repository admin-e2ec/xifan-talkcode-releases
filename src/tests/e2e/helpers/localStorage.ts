import { Page } from '@playwright/test';

/**
 * Helper functions for managing localStorage in Electron renderer process
 */

export async function clearLocalStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
  });
}

export async function setLocalStorageItem(page: Page, key: string, value: string) {
  await page.evaluate(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key, value }
  );
}

export async function getLocalStorageItem(page: Page, key: string): Promise<string | null> {
  return page.evaluate((key) => {
    return localStorage.getItem(key);
  }, key);
}

export async function skipEULA(page: Page) {
  await setLocalStorageItem(page, 'eulaAccepted', 'true');
}

export async function skipOnboarding(page: Page) {
  await setLocalStorageItem(page, 'onboardingCompleted', 'true');
}

export async function resetApp(page: Page) {
  await clearLocalStorage(page);
  await page.reload();
}
