import { test, expect } from '@playwright/test';
import { DashboardPage } from './page-objects/DashboardPage.js';

test.describe('Native Dialogs & Custom Modals Suite', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  test('should handle browser native alert dialogs', async ({ page }) => {
    // 1. Setup dialog interceptor
    // Playwright is unique because native dialogs (alert, confirm, prompt) do not freeze
    // execution. You MUST set up a listener BEFORE the dialog is triggered.
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('This is a browser native Alert dialog. Clicking OK closes it.');
      await dialog.accept(); // Closes the alert
    });

    // 2. Click button to trigger dialog
    await dashboard.nativeAlertBtn.click();

    // 3. Verify page state updated after dialog closed
    await expect(dashboard.dialogResult).toHaveText('Triggered Native Alert.');
  });

  test('should handle browser native confirm dialog options (Accept & Dismiss)', async ({ page }) => {
    // Test Scenario A: Dismiss / Click Cancel
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.dismiss(); // Clicks "Cancel"
    });

    await dashboard.nativeConfirmBtn.click();
    await expect(dashboard.dialogResult).toHaveText('User clicked: Cancel (False)');

    // Test Scenario B: Accept / Click OK
    page.once('dialog', async (dialog) => {
      await dialog.accept(); // Clicks "OK"
    });

    await dashboard.nativeConfirmBtn.click();
    await expect(dashboard.dialogResult).toHaveText('User clicked: OK (True)');
  });

  test('should handle native prompts and trigger custom animated modals', async ({ page }) => {
    // 1. Setup native prompt handler to insert answer
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      await dialog.accept('Playwright'); // Types 'Playwright' and clicks OK
    });

    // 2. Click button to trigger the prompt
    await dashboard.nativePromptBtn.click();

    // 3. Check native status string updates
    await expect(dashboard.dialogResult).toHaveText('User entered: "Playwright"');

    // 4. Assert custom HTML modal pops up as a result of typing Playwright
    await expect(dashboard.customModal).toBeVisible();

    // 5. Interact with custom modal (which lives in normal HTML DOM, unlike native alerts)
    await dashboard.customModalConfirmBtn.click();

    // 6. Assert modal gets closed cleanly
    await expect(dashboard.customModal).toBeHidden();
  });
});
