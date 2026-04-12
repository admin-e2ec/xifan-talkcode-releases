import { test, expect } from './fixtures/electron';
import { skipEULA, skipOnboarding } from './helpers/localStorage';

/**
 * Settings Panel Tests
 *
 * Validates:
 * 1. Settings navigation
 * 2. Service configuration (Whisper, Parakeet, Cloud)
 * 3. Model selection and download
 * 4. Hotkey customization
 * 5. Language switching
 * 6. Theme toggling
 */

// TODO: Update data-testid selectors to match actual UI components
test.describe.skip('Settings Panel', () => {
  test.beforeEach(async ({ controlPanelPage }) => {
    // Skip EULA and onboarding to get directly to Control Panel
    await skipEULA(controlPanelPage);
    await skipOnboarding(controlPanelPage);
    await controlPanelPage.reload();
    await controlPanelPage.waitForLoadState('domcontentloaded');
  });

  test('should navigate to settings page', async ({ controlPanelPage }) => {
    // Wait for Control Panel to load
    await expect(controlPanelPage.locator('[data-testid="control-panel"]')).toBeVisible({
      timeout: 10000,
    });

    // Click settings button/menu
    await controlPanelPage.click('[data-testid="open-settings"]');

    // Settings panel should be visible
    await expect(controlPanelPage.locator('text=Settings')).toBeVisible();
  });

  test('should display all settings sections', async ({ controlPanelPage }) => {
    // Navigate to settings
    await controlPanelPage.click('[data-testid="open-settings"]');

    // Check for main settings sections
    await expect(controlPanelPage.locator('text=Speech Recognition')).toBeVisible();
    await expect(controlPanelPage.locator('text=Hotkeys')).toBeVisible();
    await expect(controlPanelPage.locator('text=Appearance')).toBeVisible();
    await expect(controlPanelPage.locator('text=Advanced')).toBeVisible();
  });

  test('should change STT service', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');
    await controlPanelPage.click('text=Speech Recognition');

    // Change service from Whisper to Parakeet
    await controlPanelPage.click('[data-testid="service-selector"]');
    await controlPanelPage.click('[data-testid="service-option-parakeet"]');

    // Save button should appear
    await controlPanelPage.click('button:has-text("Save")');

    // Confirmation message
    await expect(controlPanelPage.locator('text=Settings saved')).toBeVisible();
  });

  test('should download and select model', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');

    // Navigate to model configuration
    await controlPanelPage.click('text=Speech Recognition');
    await controlPanelPage.click('text=Model Configuration');

    // Check available models
    await expect(controlPanelPage.locator('[data-testid="model-base"]')).toBeVisible();
    await expect(controlPanelPage.locator('[data-testid="model-medium"]')).toBeVisible();

    // Download status should be shown
    const downloadStatus = controlPanelPage.locator('[data-testid="model-download-status"]');
    await expect(downloadStatus).toBeVisible();
  });

  test('should customize hotkey', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');
    await controlPanelPage.click('text=Hotkeys');

    // Click hotkey input
    await controlPanelPage.click('[data-testid="hotkey-input"]');

    // Press new hotkey combination (Cmd+Shift+V)
    await controlPanelPage.keyboard.press('Meta+Shift+V');

    // Save
    await controlPanelPage.click('button:has-text("Save")');

    // Verify saved
    await expect(controlPanelPage.locator('text=Hotkey updated')).toBeVisible();
  });

  test('should toggle dark mode', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');
    await controlPanelPage.click('text=Appearance');

    // Toggle theme switch
    await controlPanelPage.click('[data-testid="theme-toggle"]');

    // Wait for theme to change
    await controlPanelPage.waitForTimeout(500);

    // Check if dark mode class is applied
    const htmlElement = controlPanelPage.locator('html');
    const isDark = await htmlElement.evaluate((el) => el.classList.contains('dark'));

    expect(isDark).toBeTruthy();
  });

  test('should change UI language', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');
    await controlPanelPage.click('text=Appearance');

    // Change language to Chinese
    await controlPanelPage.click('[data-testid="language-selector"]');
    await controlPanelPage.click('[data-testid="language-zh-CN"]');

    // UI should update to Chinese
    await expect(controlPanelPage.locator('text=设置')).toBeVisible({ timeout: 3000 });
  });

  test('should reset settings to defaults', async ({ controlPanelPage }) => {
    await controlPanelPage.click('[data-testid="open-settings"]');
    await controlPanelPage.click('text=Advanced');

    // Click reset button
    await controlPanelPage.click('button:has-text("Reset to Defaults")');

    // Confirmation dialog
    await expect(
      controlPanelPage.locator('text=Are you sure you want to reset all settings?')
    ).toBeVisible();

    await controlPanelPage.click('button:has-text("Confirm")');

    // Success message
    await expect(controlPanelPage.locator('text=Settings reset to defaults')).toBeVisible();
  });
});
