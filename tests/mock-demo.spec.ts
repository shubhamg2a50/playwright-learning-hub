import { test, expect } from '@playwright/test';

test('Test A: Normal Run (Real Database Data)', async ({ page }) => {
    // Go to the official public fruits demonstration page
    await page.goto('https://demo.playwright.dev/api-mocking');
    
    // The website will connect to its real server and show standard fruits (like Apple, Banana)
    // We pause for 2 seconds so you can watch the normal behavior
    await page.waitForTimeout(2000);
});

test('Test B: Mocked Run (We Hijack the Data!)', async ({ page }) => {
    // 1. Tell Playwright to intercept the browser's outbound internet traffic
    // If the browser tries to call the backend URL path ending in '/api/v1/fruits', STOP IT!
    await page.route('*/**/api/v1/fruits', async (route) => {
        
        // 2. Define our own artificial mock dataset
        const customPayload = [
            { name: 'Shubham\'s Special Mango 🥭', id: 77 },
            { name: 'Playwright Automation Core 🏎️', id: 88 }
        ];

        // 3. Fulfill the request locally by forcing the browser to take our fake list
        await route.fulfill({ 
            status: 200,
            json: customPayload 
        });
    });

    // 4. Now, tell the browser to navigate to the website
    await page.goto('https://demo.playwright.dev/api-mocking');

    // 5. Verify Pass/Fail: Assert that our custom injected text is visible on the screen!
    await expect(page.getByText('Shubham\'s Special Mango 🥭')).toBeVisible();
    console.log('✅ Mocked data is visible on the page, test passed!');
    
    // Pause for 3 seconds so you can visually enjoy your victory in the center panel!
    await page.waitForTimeout(3000);
});