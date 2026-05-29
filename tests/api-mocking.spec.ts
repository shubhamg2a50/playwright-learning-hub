/**
 * 🌐 PLAYWRIGHT API TESTING & MOCK INTERCEPTION GUIDE
 * 
 * WHAT IS API TESTING & MOCKING IN THE MODERN ERA?
 * Historically, QAs only tested application logic by manually typing into the UI.
 * In modern web development, frontends (what the user sees) and backends (servers holding data)
 * are separate. They talk using APIs (sending JSON requests).
 * 
 * AS A QA, WHY IS MOCKING SO IMPORTANT?
 * 1. Testing Edge Cases: It is very hard to force a database server to crash or return a "500 Server Error" on demand
 *    during a live test. By mocking, we can trick the browser into thinking the server failed, ensuring the UI displays an elegant error banner.
 * 2. Speed and Cost: Intercepted API calls take 0 milliseconds to execute because they never actually hit a server over the internet.
 * 3. Frontend/Backend Isolation: If a button click fails to load a card, is it because the developer wrote buggy UI code,
 *    or because the server database is down? Mocking allows you to isolate the frontend and prove exactly how the UI behaves.
 * 4. Parallel Development: You can write automated tests for a feature before the server-side developers even launch their databases.
 * 
 * HOW PLAYWRIGHT DOES IT:
 * Playwright uses `page.route(url, route => route.fulfill({ status, json }))`.
 * It acts like a proxy interceptor inside the browser engine itself.
 */

import { test, expect } from '@playwright/test';
import { DashboardPage } from './page-objects/DashboardPage.js';

test.describe('API Routing and Interception Suite', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  test('scenario 1: Fetching live un-mocked data (Real Network Integration)', async () => {
    // In this test, we DO NOT set up any mocks. We let the fetch request travel over the real internet
    // to "jsonplaceholder.typicode.com" and retrieve real data.
    
    await dashboard.fetchUserButton.click();

    // Assert loader appears and disappears
    await expect(dashboard.userDetailsCard).toBeVisible();

    // Assert that the real data has been fetched successfully
    // (jsonplaceholder.typicode.com user ID 1 is always named "Leanne Graham")
    await expect(dashboard.userNameText).toHaveText('Leanne Graham');
    await expect(dashboard.userEmailText).toContainText('Sincere@april.biz');
    await expect(dashboard.userCompanyText).toHaveText('Romaguera-Crona');
  });

  test('scenario 2: Mocking API response with Page.route (Stubbed Data)', async ({ page }) => {
    // In this test, we will INTERCEPT the network request to "jsonplaceholder.typicode.com/users/1"
    // and tell the browser to return our own custom mock JSON data instead!
    
    const mockUserData = {
      id: 1,
      name: 'Super QA Tester (Mocked)',
      email: 'playwright-pro@qa.net',
      company: {
        name: 'Antigravity Automation Inc.'
      },
      address: {
        city: 'DeepMind Orbit'
      }
    };

    // 1. Set up the route interception BEFORE clicking the button
    // The wildcard '*' ensures we match the request pattern regardless of HTTPS scheme
    await page.route('**/users/1', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        json: mockUserData
      });
    });

    // 2. Click the button to fetch user data
    await dashboard.fetchUserButton.click();

    // 3. Assert loader resolves and UI displays the MOCKED data instead of the real online database data!
    await expect(dashboard.userDetailsCard).toBeVisible();
    await expect(dashboard.userNameText).toHaveText('Super QA Tester (Mocked)');
    await expect(dashboard.userEmailText).toContainText('playwright-pro@qa.net');
    await expect(dashboard.userCompanyText).toHaveText('Antigravity Automation Inc.');
    await expect(dashboard.userCityText).toHaveText('DeepMind Orbit');
  });

  test('scenario 3: Intercepting error states (Simulating Server Downtime / 500 Codes)', async ({ page }) => {
    // Here we want to verify that if the server fails with a 500 Internal Server Error,
    // our application gracefully displays the "API Request Failed" alert card.
    
    // 1. Intercept the custom simulated-error endpoint
    await page.route('**/api/simulated-error', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server exploded' })
      });
    });

    // 2. Click the error trigger button
    await dashboard.triggerErrorButton.click();

    // 3. Assert error card is shown containing the HTTP status code
    await expect(dashboard.apiErrorAlert).toBeVisible();
    await expect(dashboard.apiErrorCodeText).toHaveText('500');
    await expect(dashboard.userDetailsCard).toBeHidden();
  });
});
