import { PrismaClient } from "@prisma/client";
import * as XLSX from "xlsx";
import { v4 as uuidv4 } from "uuid";

const FILE_PATH =
    "C:\\Users\\User\\OneDrive\\Documents\\KULIAH\\SKRIPSI ASIK\\dataset toko\\25.05.26.xlsx";
const SHEET_NAME = "Sheet1";
const SEEDER_USER = "seeder-script";
const DEFAULT_UNIT = "pcs";
const DEFAULT_MIN_QTY_DISCOUNT = 12;
const BATCH_SIZE = 500;

interface ExcelRow {
    "Kode Barang"?: string | number | null;
    "Nama Barang"?: string | number | null;
    Kategori?: string | null;
    "Harga Pokok"?: number | null;
    "Harga Jual Grosir"?: number | null;
    "Harga Jual Umum"?: number | null;
}

function isValidName(name: unknown): boolean {
    if (name === null || name === undefined) return false;
    const str = String(name).trim();
    if (str.length < 3) return false;
    if (/^\d+$/.test(str)) return false;
    return true;
}

function isValidCode(code: unknown): boolean {
    if (code === null || code === undefined) return false;
    const str = String(code).trim();
    return str.length >= 5;
}

function toNumber(v: unknown): number | null {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

async function main() {
    const apply = process.argv.includes("--apply");
    const mode = apply ? "APPLY (insert to DB)" : "DRY-RUN (preview only)";

    console.log("╔════════════════════════════════════════════╗");
    console.log(`║  Product Seeder — Mode: ${mode.padEnd(20)}║`);
    console.log("╚════════════════════════════════════════════╝\n");

    console.log(`Reading file: ${FILE_PATH}`);
    const workbook = XLSX.readFile(FILE_PATH);
    const sheet = workbook.Sheets[SHEET_NAME];
    if (!sheet) {
        throw new Error(`Sheet "${SHEET_NAME}" not found`);
    }
    const rows: ExcelRow[] = XLSX.utils.sheet_to_json(sheet, { defval: null });
    console.log(`Total rows in file: ${rows.length}\n`);

    const validRows = rows.filter((r) => {
        const validName = isValidName(r["Nama Barang"]);
        const validCode = isValidCode(r["Kode Barang"]);
        const price = toNumber(r["Harga Jual Umum"]);
        return validName && validCode && price !== null && price > 0;
    });
    const skippedCount = rows.length - validRows.length;
    console.log(`✓ Valid rows: ${validRows.length}`);
    console.log(`✗ Skipped (invalid name/code/price): ${skippedCount}\n`);

    const codeMap = new Map<string, ExcelRow>();
    for (const r of validRows) {
        const code = String(r["Kode Barang"]).trim();
        if (!codeMap.has(code)) codeMap.set(code, r);
    }
    const uniqueRows = Array.from(codeMap.values());
    console.log(`Unique by code: ${uniqueRows.length}`);
    console.log(`Duplicate codes removed: ${validRows.length - uniqueRows.length}\n`);

    const brandNames = Array.from(
        new Set(
            uniqueRows
                .map((r) => r.Kategori)
                .filter((b): b is string => !!b && String(b).trim().length > 0)
                .map((b) => String(b).trim()),
        ),
    );
    console.log(`Unique brands found: ${brandNames.length}`);
    console.log(`  Sample: ${brandNames.slice(0, 10).join(", ")}${brandNames.length > 10 ? ", ..." : ""}\n`);

    console.log("Sample products to be inserted (first 3):");
    uniqueRows.slice(0, 3).forEach((r, i) => {
        const price = toNumber(r["Harga Jual Umum"]);
        const bulkPrice = toNumber(r["Harga Jual Grosir"]);
        const purchasePrice = toNumber(r["Harga Pokok"]);
        const hasBulkDiscount =
            bulkPrice !== null && price !== null && bulkPrice > 0 && bulkPrice < price;
        console.log(`  [${i + 1}]`);
        console.log(`    code:                "${String(r["Kode Barang"]).trim()}"`);
        console.log(`    name:                "${String(r["Nama Barang"]).trim()}"`);
        console.log(`    brand (Kategori):    "${r.Kategori ?? "(none)"}"`);
        console.log(`    price (Umum):        ${price}`);
        console.log(`    purchasePrice:       ${purchasePrice}`);
        console.log(`    bulkDiscountPrice:   ${hasBulkDiscount ? bulkPrice : "(none)"}`);
        console.log(`    unit:                "${DEFAULT_UNIT}"`);
    });
    console.log();

    if (!apply) {
        console.log("════════════════════════════════════════════");
        console.log("DRY-RUN complete. No data was written.");
        console.log("To actually insert, run with --apply flag:");
        console.log("  npx ts-node scripts/seed-products.ts --apply");
        console.log("════════════════════════════════════════════");
        return;
    }

    const prisma = new PrismaClient();
    try {
        console.log("════════════════════════════════════════════");
        console.log("APPLYING TO DATABASE...");
        console.log("════════════════════════════════════════════\n");

        console.log("Step 1: Sync brands");
        const existingBrands = await prisma.brand.findMany({
            where: { name: { in: brandNames } },
            select: { id: true, name: true },
        });
        const brandMap = new Map<string, string>(existingBrands.map((b) => [b.name, b.id]));
        console.log(`  Existing brands in DB: ${existingBrands.length}`);

        const newBrandNames = brandNames.filter((n) => !brandMap.has(n));
        if (newBrandNames.length > 0) {
            const newBrandsData = newBrandNames.map((name) => ({
                id: uuidv4(),
                name,
                createdBy: SEEDER_USER,
            }));
            await prisma.brand.createMany({ data: newBrandsData, skipDuplicates: true });
            for (const b of newBrandsData) brandMap.set(b.name, b.id);
            console.log(`  ✓ Created ${newBrandsData.length} new brands`);
        } else {
            console.log(`  No new brands needed`);
        }
        console.log();

        console.log(`Step 2: Insert ${uniqueRows.length} products (batch size ${BATCH_SIZE})`);
        let inserted = 0;
        let dbSkipped = 0;

        for (let i = 0; i < uniqueRows.length; i += BATCH_SIZE) {
            const chunk = uniqueRows.slice(i, i + BATCH_SIZE);
            const productsData = chunk.map((r) => {
                const code = String(r["Kode Barang"]).trim();
                const name = String(r["Nama Barang"]).trim();
                const brandName = r.Kategori ? String(r.Kategori).trim() : null;
                const brandId = brandName ? brandMap.get(brandName) ?? null : null;
                const purchasePrice = toNumber(r["Harga Pokok"]);
                const price = toNumber(r["Harga Jual Umum"])!;
                const bulkPrice = toNumber(r["Harga Jual Grosir"]);
                const hasBulkDiscount =
                    bulkPrice !== null && bulkPrice > 0 && bulkPrice < price;

                return {
                    name,
                    code,
                    price,
                    purchasePrice: purchasePrice !== null ? purchasePrice.toString() : null,
                    brandId,
                    bulkDiscountEnabled: hasBulkDiscount,
                    bulkDiscountPrice: hasBulkDiscount ? bulkPrice : null,
                    minQuantityForDiscount: hasBulkDiscount ? DEFAULT_MIN_QTY_DISCOUNT : null,
                    unit: DEFAULT_UNIT,
                    createdBy: SEEDER_USER,
                };
            });

            const result = await prisma.product.createMany({
                data: productsData,
                skipDuplicates: true,
            });
            inserted += result.count;
            dbSkipped += chunk.length - result.count;
            const batchNum = Math.floor(i / BATCH_SIZE) + 1;
            const totalBatches = Math.ceil(uniqueRows.length / BATCH_SIZE);
            console.log(
                `  Batch ${batchNum}/${totalBatches}: +${result.count} inserted, ${chunk.length - result.count} skipped (total: ${inserted})`,
            );
        }

        console.log("\n════════════════════════════════════════════");
        console.log("✓ DONE!");
        console.log(`  Inserted:   ${inserted}`);
        console.log(`  DB-skipped: ${dbSkipped} (code already exists)`);
        console.log("════════════════════════════════════════════");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("\n✗ FAILED:", err.message);
    if (err.code === "P2002") {
        console.error("  (unique constraint violation — check 'code' column)");
    }
    process.exit(1);
});
