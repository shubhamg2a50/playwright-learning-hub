import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs'; // 📑 STEP 1: Import the standard Node.js File System module
import { readExcelAsObjects, ensureFileExistsWithData } from './excel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECENT_REPORT_PATH = path.join(__dirname, '../../tests/data/RecentReport.xlsx');
const HISTORY_LOG_PATH = path.join(__dirname, '../../tests/data/HistoricalAuditLog.xlsx');

export interface ExecutionRecord {
    username: string;
    email: string;
    status: string;
    timestamp: string;
}

export class ReportManager {
    /** Generates a fresh execution snapshot, erasing the previous run log */
    static saveRecentSnapshot(records: ExecutionRecord[]) {
        const matrix: string[][] = [['Captured_Username', 'Captured_Email', 'Submission_Status', 'Execution_Time']];
        
        for (const r of records) {
            matrix.push([r.username, r.email, r.status, r.timestamp]);
        }
        
        // 📑 STEP 2: Wipe out the old snapshot file if it exists so the helper is forced to write fresh data
        if (fs.existsSync(RECENT_REPORT_PATH)) {
            fs.unlinkSync(RECENT_REPORT_PATH);
        }
        
        ensureFileExistsWithData(RECENT_REPORT_PATH, matrix);
        console.log(`🟢 Recent Snapshot Ledger written securely to disk: ${RECENT_REPORT_PATH}`);
    }

    /** Appends new metrics cleanly into the bottom rows of the history data sheet */
    static appendToHistoricalArchive(newRecords: ExecutionRecord[]) {
        let existingHistoryRows: any[] = [];
        
        // Read any data that was recorded in previous days/runs BEFORE we delete anything
        try {
            existingHistoryRows = readExcelAsObjects(HISTORY_LOG_PATH);
        } catch (error) {
            console.log('ℹ️ Historical archive file not found. Initializing a clean rolling ledger database.');
        }

        const consolidatedMatrix: string[][] = [['Captured_Username', 'Captured_Email', 'Submission_Status', 'Execution_Time']];

        // Hydrate our code matrix with your legacy historical records
        for (const oldRow of existingHistoryRows) {
            // Using a fallback approach ensures it reads the rows accurately regardless of header casing variants
            const username = oldRow.Captured_Username || oldRow.username || '';
            const email = oldRow.Captured_Email || oldRow.email || '';
            const status = oldRow.Submission_Status || oldRow.status || '';
            const timestamp = oldRow.Execution_Time || oldRow.timestamp || '';
            
            consolidatedMatrix.push([username, email, status, timestamp]);
        }

        // Seamlessly stack your newest test run records straight onto the bottom
        for (const r of newRecords) {
            consolidatedMatrix.push([r.username, r.email, r.status, r.timestamp]);
        }

        // 📑 STEP 3: Delete the old history file so the helper writes the fully expanded, combined matrix
        if (fs.existsSync(HISTORY_LOG_PATH)) {
            fs.unlinkSync(HISTORY_LOG_PATH);
        }

        ensureFileExistsWithData(HISTORY_LOG_PATH, consolidatedMatrix);
        console.log(`📚 Historical Archive Ledger updated: ${HISTORY_LOG_PATH} (Total entries: ${consolidatedMatrix.length - 1})`);
    }
}