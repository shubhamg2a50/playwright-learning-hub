import { test } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureFileExistsWithData, readExcelAsObjects } from './helpers/excel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const userDataDir = path.join(__dirname, '../tests/data/UserData.xlsx');

test('read excel file and log rows', async () => {
	const data = [
		['email', 'password'],
		['alice@example.com', 'alicePass123'],
		['bob@example.com', 'bobSecure!'],
		['carol@example.com', 'carolPwd#456'],
	];

	// ensure sample exists (will not overwrite existing file)
	ensureFileExistsWithData(userDataDir, data);

	// read and log objects
	const rows = readExcelAsObjects(userDataDir);
	console.log('Excel rows:', JSON.stringify(rows, null, 2));
	if (!rows || rows.length === 0) {
		throw new Error('No rows found in Excel file');
	}
});