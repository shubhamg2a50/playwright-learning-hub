/**
 * 🚀 ADVANCED AUTOMATION TESTING SCENARIOS SPEC
 * 
 * 1. VISUAL REGRESSION TESTING (Screenshot Diffing)
 *    Instead of asserting element text or lists, Visual Regression captures a full-page screenshot
 *    and compares it pixel-by-pixel against a "baseline" master screenshot.
 *    - To generate/update snapshots, run: `npx playwright test --update-snapshots`
 *    - Playwright automatically flags any tiny pixel differences (e.g. shifts in text or color).
 * 
 * 2. COOKIE MANIPULATION
 *    Websites use Cookies to track login tokens and session states.
 *    Playwright gives you full API control over cookies using `browserContext.cookies()` and `browserContext.addCookies()`.
 *    This allows you to bypass login forms by instantly injecting valid session cookies!
 * 
 * 3. MULTI-TAB ORCHESTRATION
 *    When you click a link that has `target="_blank"`, the browser launches a brand-new tab.
 *    Playwright handles this asynchronously using `context.waitForEvent('page')`, allowing you
 *    to command both tabs simultaneously!
 */

import { test, expect } from '@playwright/test';
import { DashboardPage } from './page-objects/DashboardPage.js';

test.describe('Advanced Automation Scenarios', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  // ==========================================
  // A. VISUAL REGRESSION TESTING (SCREENSHOTS)
  // ==========================================
  test('should match dashboard visual screenshot baseline', async ({ page }) => {
    // Note: The very first time you run this test, Playwright will throw an error:
    // "Error: A snapshot doesn't exist at... Writing baseline."
    // This is normal! It generates the gold standard image. The second run will pass!
    
    // We mask the dynamic counts and clocks to prevent flaky test failures during visual comparison.
    await expect(page).toHaveScreenshot('dashboard-master.png', {
      mask: [
        dashboard.profilesHistory, // history updates frequently
        dashboard.backlogList,     // dynamic task times
        dashboard.doneList
      ],
      maxDiffPixelRatio: 0.05,    // Highly recommended for cross-browser tests to ignore subpixel antialiasing differences
      timeout: 10000              // Give browsers sufficient time to stabilize and render in resource-constrained environments
    });
  });

  test('should match visual screenshot after toggling theme to light mode', async ({ page }) => {
    // Click button to toggle CSS themes
    await dashboard.toggleTheme();
    await expect(dashboard.themeStatus).toHaveText('Light Mode');

    // Verify visual match of light mode styles
    await expect(page).toHaveScreenshot('dashboard-light-mode.png', {
      mask: [
        dashboard.profilesHistory,
        dashboard.backlogList,
        dashboard.doneList
      ],
      maxDiffPixelRatio: 0.05,    // Allow cross-browser subpixel rendering differences
      timeout: 10000              // Sufficient stabilizing rendering window
    });
  });

  // ==========================================
  // B. BROWSER COOKIES MANIPULATION
  // ==========================================
  test('should write, read, and assert cookies in the browser session', async ({ context }) => {
    // 1. Verify there are initially no 'learning_playwright' cookies set
    let initialCookies = await context.cookies();
    let targetCookie = initialCookies.find(c => c.name === 'learning_playwright');
    expect(targetCookie).toBeUndefined();

    // 2. Click "Set Cookie" button in UI and read cookies
    await dashboard.cookieSetBtn.click();
    await expect(dashboard.cookieStatus).toContainText('Cookie Found!');

    let updatedCookies = await context.cookies();
    targetCookie = updatedCookies.find(c => c.name === 'learning_playwright');
    expect(targetCookie).toBeDefined();
    expect(targetCookie?.value).toBe('TypeScript_Rulez');

    // 3. Alternatively, bypass the UI and INJECT a custom cookie directly via API!
    // This is how modern QAs bypass login screens to speed up execution times.
    await context.addCookies([{
      name: 'learning_playwright',
      value: 'Injected_Via_Playwright_API',
      domain: 'localhost',
      path: '/'
    }]);

    // 4. Refresh page to verify the app immediately reads the injected cookie
    await dashboard.page.reload();
    await expect(dashboard.cookieStatus).toContainText('Injected_Via_Playwright_API');
  });

  // ==========================================
  // C. MULTI-TAB ORCHESTRATION
  // ==========================================
  test('should handle links opening in new browser tabs', async ({ context }) => {
    // 1. Set up tab interceptor listener in the browser context
    // This promise will resolve when the browser engine spawns a new window event.
    const newTabPromise = context.waitForEvent('page');

    // 2. Click the link that triggers target="_blank"
    await dashboard.openTabLink.click();

    // 3. Await for page object to resolve and load
    const newTab = await newTabPromise;
    await newTab.waitForLoadState();

    // 4. We can now control the NEW tab fully!
    await expect(newTab).toHaveTitle('Apex Automation Guide - Playwright + TypeScript');
    
    const guideHeading = newTab.locator('#guide-title');
    await expect(guideHeading).toHaveText('Modern Test Automation Guide');

    const verifyMessage = newTab.locator('#guide-verification-msg');
    await expect(verifyMessage).toContainText('congratulations! You have successfully tracked');

    // 5. We can still control the ORIGINAL dashboard tab in parallel!
    await dashboard.usernameInput.fill('still_active_here');
    await expect(dashboard.usernameInput).toHaveValue('still_active_here');

    // 6. Close the new tab cleanly
    await newTab.close();
    expect(newTab.isClosed()).toBe(true);
  });
});
