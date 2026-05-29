import { test, expect } from '@playwright/test';
import { DashboardPage } from './page-objects/DashboardPage.js';

test.describe('Kanban Board Tests', () => {
  let dashboard: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page);
    await dashboard.goto();
  });

  test('should load default tasks and verify initial list counts', async () => {
    // 1. Assert there are exactly 2 items in the backlog on load
    const backlogItems = dashboard.backlogList.locator('.task-item');
    await expect(backlogItems).toHaveCount(2);

    // 2. Validate count bubble text match
    await expect(dashboard.backlogCount).toHaveText('2');
    await expect(dashboard.doneCount).toHaveText('0');
  });

  test('should handle asynchronous task addition with loading spinners', async () => {
    // 1. Call custom POM helper which fills name and awaits completion of simulated network lag spinner
    await dashboard.addTask('Master Page Object Model');

    // 2. Assert task item was appended
    const backlogItems = dashboard.backlogList.locator('.task-item');
    await expect(backlogItems).toHaveCount(3);
    await expect(backlogItems.last()).toContainText('Master Page Object Model');

    // 3. Verify counts are synchronized
    await expect(dashboard.backlogCount).toHaveText('3');
  });

  test('should delete an active task from list', async () => {
    // 1. Get locator for first task item
    const firstTask = dashboard.backlogList.locator('.task-item').first();
    const taskName = await firstTask.locator('span').textContent();

    // 2. Click the specific delete button inside that item card
    await firstTask.locator('.task-delete-btn').click();

    // 3. Verify task is removed
    await expect(dashboard.backlogList.locator('.task-item', { hasText: taskName! })).toBeHidden();
    await expect(dashboard.backlogCount).toHaveText('1');
  });

  test('should drag and drop a task from Backlog to Done column', async ({ page }) => {
    // 1. Locate the task element to drag
    const dragTask = dashboard.backlogList.locator('.task-item', { hasText: 'Setup Playwright Config' });
    
    // 2. ADVANCED INTERMEDIATE QA CONCEPT: HTML5 Drag & Drop
    // Some browsers (especially Chromium) can be picky with simulating manual mouse drag coordinates on standard HTML5 grids.
    // By dispatching native 'dragstart' and 'drop' events directly inside the browser DOM with a mock DataTransfer container,
    // we bypass flaky cursor timing issues and achieve 100% stable execution!
    const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
    await dragTask.dispatchEvent('dragstart', { dataTransfer });
    await dashboard.doneList.dispatchEvent('drop', { dataTransfer });

    // 3. Verify target counts have updated correctly
    await expect(dashboard.backlogCount).toHaveText('1');
    await expect(dashboard.doneCount).toHaveText('1');

    // 4. Verify the item now resides in the done column list
    const doneItems = dashboard.doneList.locator('.task-item');
    await expect(doneItems).toHaveCount(1);
    await expect(doneItems.first()).toContainText('Setup Playwright Config');
  });
});
