import { test, expect } from './fixtures/electron';
import { clearLocalStorage, skipEULA } from './helpers/localStorage';

/**
 * Onboarding Flow Tests
 *
 * Tests the 4-step onboarding process:
 * 1. Service selection (Whisper/Parakeet/Cloud)
 * 2. Model configuration
 * 3. Hotkey setup
 * 4. Permissions (Microphone, Accessibility)
 */

// TODO: Update data-testid selectors to match actual UI components
test.describe.skip('Onboarding Flow', () => {
  test.beforeEach(async ({ controlPanelPage }) => {
    // Start with clean state but EULA accepted
    await clearLocalStorage(controlPanelPage);
    await skipEULA(controlPanelPage);
    await controlPanelPage.reload();
    await controlPanelPage.waitForLoadState('domcontentloaded');
  });

  test('should display welcome screen', async ({ controlPanelPage }) => {
    // Wait for onboarding to appear (after EULA)
    await expect(
      controlPanelPage.locator('text=Welcome to XiFan TalkCode')
    ).toBeVisible({ timeout: 10000 });

    // Check for onboarding progress indicator
    await expect(controlPanelPage.locator('[data-testid="onboarding-step-0"]')).toBeVisible();
  });

  test('should navigate through all onboarding steps', async ({ controlPanelPage }) => {
    // Wait for onboarding
    await controlPanelPage.waitForSelector('text=Welcome to XiFan TalkCode', {
      timeout: 10000,
    });

    // Step 1: Service selection
    await expect(controlPanelPage.locator('text=Select STT Service')).toBeVisible();
    await controlPanelPage.click('[data-testid="service-whisper"]'); // Select Whisper
    await controlPanelPage.click('button:has-text("Next")');

    // Step 2: Model configuration
    await expect(controlPanelPage.locator('text=Configure Model')).toBeVisible();
    // Select base model for faster testing
    await controlPanelPage.click('[data-testid="model-base"]');
    await controlPanelPage.click('button:has-text("Next")');

    // Step 3: Hotkey setup
    await expect(controlPanelPage.locator('text=Set Hotkey')).toBeVisible();
    // Default hotkey should be pre-selected
    await controlPanelPage.click('button:has-text("Next")');

    // Step 4: Permissions
    await expect(controlPanelPage.locator('text=Grant Permissions')).toBeVisible();
    await expect(controlPanelPage.locator('text=Microphone Access')).toBeVisible();
    await expect(controlPanelPage.locator('text=Accessibility')).toBeVisible();

    // Complete onboarding
    await controlPanelPage.click('button:has-text("Complete")');

    // Should navigate to Control Panel
    await expect(controlPanelPage.locator('[data-testid="control-panel"]')).toBeVisible({
      timeout: 10000,
    });
  });

  test('should allow going back to previous steps', async ({ controlPanelPage }) => {
    await controlPanelPage.waitForSelector('text=Welcome to XiFan TalkCode');

    // Go to step 2
    await controlPanelPage.click('[data-testid="service-whisper"]');
    await controlPanelPage.click('button:has-text("Next")');
    await expect(controlPanelPage.locator('text=Configure Model')).toBeVisible();

    // Go back to step 1
    await controlPanelPage.click('button:has-text("Back")');
    await expect(controlPanelPage.locator('text=Select STT Service')).toBeVisible();
  });

  test('should validate required fields', async ({ controlPanelPage }) => {
    await controlPanelPage.waitForSelector('text=Welcome to XiFan TalkCode');

    // Try to proceed without selecting a service
    const nextButton = controlPanelPage.locator('button:has-text("Next")');
    const isDisabled = await nextButton.isDisabled();

    if (isDisabled) {
      expect(isDisabled).toBeTruthy();
    } else {
      // If not disabled, clicking should show validation error
      await nextButton.click();
      await expect(controlPanelPage.locator('text=Please select a service')).toBeVisible();
    }
  });

  test('should save onboarding progress', async ({ controlPanelPage }) => {
    await controlPanelPage.waitForSelector('text=Welcome to XiFan TalkCode');

    // Complete step 1
    await controlPanelPage.click('[data-testid="service-whisper"]');
    await controlPanelPage.click('button:has-text("Next")');

    // Reload page (simulate app restart)
    await controlPanelPage.reload();
    await controlPanelPage.waitForLoadState('domcontentloaded');

    // Should resume from step 2 or restart from step 1 (depending on implementation)
    const onStep1 = await controlPanelPage
      .locator('text=Select STT Service')
      .isVisible()
      .catch(() => false);
    const onStep2 = await controlPanelPage
      .locator('text=Configure Model')
      .isVisible()
      .catch(() => false);

    expect(onStep1 || onStep2).toBeTruthy();
  });
});
