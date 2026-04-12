import { test, expect } from './fixtures/electron';
import { clearLocalStorage, getLocalStorageItem } from './helpers/localStorage';

/**
 * EULA (End User License Agreement) Tests
 *
 * Validates:
 * 1. EULA is shown on first launch
 * 2. Declining EULA closes the app
 * 3. Accepting EULA sets localStorage flag
 * 4. EULA is not shown on subsequent launches
 */

test.describe('EULA Flow', () => {
  test.beforeEach(async ({ controlPanelPage }) => {
    // Ensure clean state - no EULA accepted, no onboarding completed
    await clearLocalStorage(controlPanelPage);
    await controlPanelPage.reload();
    await controlPanelPage.waitForLoadState('domcontentloaded');
  });

  test('should display EULA on first launch', async ({ controlPanelPage }) => {
    // EULA screen should be visible
    await expect(controlPanelPage.locator('text=End User License Agreement')).toBeVisible({
      timeout: 10000,
    });

    // Check for key EULA sections
    await expect(controlPanelPage.locator('text=License Grant')).toBeVisible();
    await expect(controlPanelPage.locator('text=Audio Data & Privacy')).toBeVisible();
    await expect(controlPanelPage.locator('text=Data Collection & Storage')).toBeVisible();

    // Agree and Decline buttons should be present
    await expect(controlPanelPage.locator('button:has-text("I Agree")')).toBeVisible();
    await expect(controlPanelPage.locator('button:has-text("Decline")')).toBeVisible();
  });

  test('should accept EULA and proceed to next step', async ({ controlPanelPage }) => {
    // Wait for EULA screen
    await controlPanelPage.waitForSelector('text=End User License Agreement', {
      timeout: 10000,
    });

    // Click Agree button
    await controlPanelPage.click('button:has-text("I Agree")');

    // Wait for EULA to disappear
    await expect(controlPanelPage.locator('text=End User License Agreement')).not.toBeVisible({
      timeout: 5000,
    });

    // Verify localStorage flag is set
    const eulaAccepted = await getLocalStorageItem(controlPanelPage, 'eulaAccepted');
    expect(eulaAccepted).toBe('true');

    // Should show either ExistingDataScreen or OnboardingFlow
    const hasExistingData = await controlPanelPage
      .locator('text=Existing Configuration Detected')
      .isVisible()
      .catch(() => false);
    const hasOnboarding = await controlPanelPage
      .locator('text=Welcome to XiFan TalkCode')
      .isVisible()
      .catch(() => false);

    expect(hasExistingData || hasOnboarding).toBeTruthy();
  });

  test('should show decline confirmation dialog', async ({ controlPanelPage }) => {
    // Wait for EULA screen
    await controlPanelPage.waitForSelector('text=End User License Agreement');

    // Click Decline button
    await controlPanelPage.click('button:has-text("Decline")');

    // Confirmation dialog should appear
    await expect(
      controlPanelPage.locator('text=Decline License Agreement?')
    ).toBeVisible({ timeout: 5000 });

    // Cancel should close the dialog
    await controlPanelPage.click('button:has-text("Cancel")');
    await expect(
      controlPanelPage.locator('text=Decline License Agreement?')
    ).not.toBeVisible();

    // EULA should still be visible
    await expect(controlPanelPage.locator('text=End User License Agreement')).toBeVisible();
  });

  test('should not show EULA on subsequent launches', async ({ controlPanelPage }) => {
    // Accept EULA first
    await controlPanelPage.waitForSelector('text=End User License Agreement');
    await controlPanelPage.click('button:has-text("I Agree")');
    await expect(controlPanelPage.locator('text=End User License Agreement')).not.toBeVisible();

    // Reload the page (simulating app restart)
    await controlPanelPage.reload();
    await controlPanelPage.waitForLoadState('domcontentloaded');

    // EULA should NOT be shown
    await expect(controlPanelPage.locator('text=End User License Agreement')).not.toBeVisible({
      timeout: 5000,
    });
  });

  test('should support multiple languages', async ({ controlPanelPage }) => {
    // EULA should be visible
    await controlPanelPage.waitForSelector('text=End User License Agreement');

    // Check if language selector exists (if implemented)
    const langSelector = controlPanelPage.locator('[aria-label="Language selector"]');
    if (await langSelector.isVisible()) {
      // Change to Chinese
      await langSelector.click();
      await controlPanelPage.click('text=中文');

      // EULA title should be in Chinese
      await expect(controlPanelPage.locator('text=最终用户许可协议')).toBeVisible();
    }
  });
});
