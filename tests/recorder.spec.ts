import { test } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { readExcelAsObjects } from './helpers/excel.js';
import { ProfilePage } from './page-objects/ProfilePage.js';
import { ReportManager, ExecutionRecord } from './helpers/reportManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const inputExcelPath = path.join(__dirname, '../tests/data/UserData.xlsx');

test('Clean Scalable Data-Driven Architecture Form Execution', async ({ page }) => {
    // ⚙️ CONTEXT SWITCH CONFIGURATION
    // True: Restricts scope to only user #1 in the RAM heap arrays.
    // False: Loops seamlessly across your complete spreadsheet dataset collections.
    const isolateFirstUserOnly = true;

    // Instantiation of encapsulated page interactions and datasets
    const profilePage = new ProfilePage(page);
    let rows = readExcelAsObjects(inputExcelPath);
    const executionLogsTracker: ExecutionRecord[] = [];

    if (isolateFirstUserOnly && rows.length > 0) {
        rows = [rows[1]]; // Slice data streams cleanly inside the local memory scope
    }

    // Executing the business test loop narrative
    for (const row of rows) {
        await profilePage.load();
        await profilePage.fillProfileForm(row.username, row.email, row.qa_experience);
        await profilePage.submitForm();
        await profilePage.verifySuccessBanner();

        // Stash run parameters into our decoupled tracking container arrays
        executionLogsTracker.push({
            username: row.username,
            email: row.email,
            status: 'PASSED',
            timestamp: new Date().toLocaleString()
        });
    }

    // Distribute logging objects to completely isolated reporting engines in 0 milliseconds
    ReportManager.saveRecentSnapshot(executionLogsTracker);
    ReportManager.appendToHistoricalArchive(executionLogsTracker);
});