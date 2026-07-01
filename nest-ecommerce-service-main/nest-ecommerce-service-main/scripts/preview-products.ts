import * as XLSX from "xlsx";
import * as path from "path";

const FILE_PATH = "C:\\Users\\User\\OneDrive\\Documents\\KULIAH\\SKRIPSI ASIK\\dataset toko\\25.05.26.xlsx";

function preview() {
    console.log(`Reading: ${FILE_PATH}\n`);

    const workbook = XLSX.readFile(FILE_PATH);
    const sheetNames = workbook.SheetNames;

    console.log(`Sheet names (${sheetNames.length}):`);
    sheetNames.forEach((n, i) => console.log(`  [${i}] ${n}`));
    console.log();

    sheetNames.forEach((sheetName) => {
        console.log(`========== Sheet: ${sheetName} ==========`);
        const sheet = workbook.Sheets[sheetName];
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: null });

        console.log(`Total rows: ${rows.length}`);

        if (rows.length === 0) {
            console.log("(empty)\n");
            return;
        }

        const headers = Object.keys(rows[0]);
        console.log(`Headers (${headers.length}):`);
        headers.forEach((h) => console.log(`  - "${h}"`));

        console.log("\nFirst 3 rows:");
        rows.slice(0, 3).forEach((r, i) => {
            console.log(`  Row ${i + 1}:`);
            for (const [k, v] of Object.entries(r)) {
                console.log(`    ${k}: ${JSON.stringify(v)} (${typeof v})`);
            }
        });

        console.log();
    });
}

try {
    preview();
} catch (err: any) {
    console.error("ERROR:", err.message);
    if (err.code === "EBUSY" || err.message.includes("lock")) {
        console.error("\n>> File is locked. Close Excel first.");
    }
    process.exit(1);
}
