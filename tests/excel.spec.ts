import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureFileExistsWithData, readExcelAsObjects } from './helpers/excel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const userDataDir = path.join(__dirname, '../tests/data/UserData.xlsx');

test('Data-Driven Profile Form Submission', async ({ page }) => {
	// 1. Define sample baseline data mapping to your exact Excel columns
	// NOTE: For qa_experience, use 'beginner', 'intermediate', or 'expert' to match the HTML dropdown values!
	const sampleData = [
		['username', 'email', 'qa_experience'],
		['ShubhamQA', 'shubham@example.com', 'expert'],
		['AliceTester', 'alice@example.com', 'beginner'],
	];

	// Ensure the sample spreadsheet exists with proper structure
	ensureFileExistsWithData(userDataDir, sampleData);

	// 2. Read rows from your visual Excel sheet
	const rows = readExcelAsObjects(userDataDir);
	console.log('Extracted Excel Rows:', JSON.stringify(rows, null, 2));

	// 3. Loop through each row and execute the test actions against the website
	for (const row of rows) {
		// Navigate to the dashboard homepage
		await page.goto('/');

		// STEP A: Fill the Username (Targeting by its unique HTML ID attribute)
		await page.getByPlaceholder('Min 5 characters').fill(row.username);

		// STEP B: Fill the Email Address (Targeting by its unique HTML ID attribute)
		await page.getByPlaceholder('example@domain.com').fill(row.email);

		// STEP C: Select option from Dropdown Menu (Dropdowns use .selectOption() instead of .fill())
		await page.locator('#experience').selectOption(row.qa_experience);

		// STEP D: Click the "Save Profile" Submit Button
		await page.locator('#submit-btn').click();

		// STEP E: Verify Pass/Fail (Check if the success alert box turns visible on the screen)
		const successAlert = page.locator('#form-success');
		await expect(successAlert).toBeVisible();
	}
});