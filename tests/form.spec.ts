import { test, expect } from '@playwright/test';
import { DashboardPage } from './page-objects/DashboardPage.js';

test.describe('Dashboard Form Tests', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  test('should submit form successfully and add to history', async () => {
    // 1. Submit form using the Page Object Model helper method
    await dashboard.saveProfile('john_doe', 'john@example.com', 'intermediate', true);

    // 2. Assert success banner is visible
    await expect(dashboard.successAlert).toBeVisible();
    await expect(dashboard.successAlert).toContainText('Profile saved successfully');

    // 3. Assert input fields were cleared automatically
    await expect(dashboard.usernameInput).toHaveValue('');
    await expect(dashboard.emailInput).toHaveValue('');
    await expect(dashboard.subscribeCheckbox).not.toBeChecked();

    // 4. Assert profile was recorded in the history log list
    const firstHistoryItem = dashboard.profilesHistory.locator('li').first();
    await expect(firstHistoryItem).toContainText('john_doe');
    await expect(firstHistoryItem).toContainText('john@example.com');
    await expect(firstHistoryItem).toContainText('Exp: Intermediate (3-5 years) | Subscribed');
  });

  test('should display validation errors for invalid inputs', async () => {
    // 1. Enter too short a username and a bad email structure
    await dashboard.usernameInput.fill('abc');
    await dashboard.emailInput.fill('invalid-email-format');
    await dashboard.submitButton.click();

    // 2. Validate error messages are shown
    await expect(dashboard.usernameError).toBeVisible();
    await expect(dashboard.emailError).toBeVisible();

    // 3. Correct the username and verify its error goes away
    await dashboard.usernameInput.fill('superqa');
    await dashboard.submitButton.click(); // re-attempt

    // Username should now be valid, email error remains
    await expect(dashboard.usernameError).toBeHidden();
    await expect(dashboard.emailError).toBeVisible();

    // 4. Correct email and submit again
    await dashboard.emailInput.fill('superqa@playwright.dev');
    await dashboard.submitButton.click();

    // Both errors should be gone and form submitted successfully
    await expect(dashboard.usernameError).toBeHidden();
    await expect(dashboard.emailError).toBeHidden();
    await expect(dashboard.successAlert).toBeVisible();
  });
});
