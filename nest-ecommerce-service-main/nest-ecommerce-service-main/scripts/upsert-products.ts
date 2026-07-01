import { PrismaClient } from "@prisma/client";
import * as XLSX from "xlsx";
import { v4 as uuidv4 } from "uuid";

const FILE_PATH =
    "C:\\Users\\User\\OneDrive\\Documents\\KULIAH\\SKRIPSI ASIK\\dataset toko\\25.05.26.xlsx";
const SHEET_NAME = "Sheet1";
const SEEDER_USER = "seeder-script";
const DEFAULT_UNIT = "pcs";
const DEFAULT_MIN_QTY_DISCOUNT = 12;
const INSERT_BATCH_SIZE = 500;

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
    return String(code).trim().length >= 5;
}

function toNumber(v: unknown): number | null {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function normalizeBrand(name: string): string {
    return name.trim().toLowerCase();
}

async function main() {
    const apply = process.argv.includes("--apply");
    const mode = apply ? "APPLY (upsert to DB)" : "DRY-RUN (preview only)";

    console.log("╔════════════════════════════════════════════╗");
    console.log(`║  Product Upsert — Mode: ${mode.padEnd(20)}║`);
    console.log("╚════════════════════════════════════════════╝\n");

    console.log(`Reading: ${FILE_PATH}`);
    const workbook = XLSX.readFile(FILE_PATH);
    const rows: ExcelRow[] = XLSX.utils.sheet_to_json(workbook.Sheets[SHEET_NAME], {
        defval: null,
    });
    console.log(`Total rows: ${rows.length}`);

    const validRows = rows.filter(
        (r) =>
            isValidName(r["Nama Barang"]) &&
            isValidCode(r["Kode Barang"]) &&
            (toNumber(r["Harga Jual Umum"]) ?? 0) > 0,
    );
    console.log(`✓ Valid: ${validRows.length}, ✗ Skipped: ${rows.length - validRows.length}`);

    const codeMap = new Map<string, ExcelRow>();
    for (const r of validRows) {
        const code = String(r["Kode Barang"]).trim();
        if (!codeMap.has(code)) codeMap.set(code, r);
    }
    const uniqueRows = Array.from(codeMap.values());
    console.log(`Unique by code: ${uniqueRows.length}\n`);

    const prisma = new PrismaClient();
    try {
        console.log("Step 1/4: Fetching existing data from DB...");
        const [existingProducts, existingBrands] = await Promise.all([
            prisma.product.findMany({
                select: { id: true, code: true },
                where: { code: { in: uniqueRows.map((r) => String(r["Kode Barang"]).trim()) } },
            }),
            prisma.brand.findMany({ select: { id: true, name: true } }),
        ]);
        const productByCode = new Map(existingProducts.map((p) => [p.code!, p.id]));
        const brandByNormName = new Map(
            existingBrands.map((b) => [normalizeBrand(b.name), { id: b.id, name: b.name }]),
        );
        console.log(`  Existing products by code: ${productByCode.size}`);
        console.log(`  Existing brands: ${brandByNormName.size}\n`);

        const brandNamesInExcel = Array.from(
            new Set(
                uniqueRows
                    .map((r) => r.Kategori)
                    .filter((b): b is string => !!b && String(b).trim().length > 0)
                    .map((b) => String(b).trim()),
            ),
        );
        const newBrandNames = brandNamesInExcel.filter(
            (n) => !brandByNormName.has(normalizeBrand(n)),
        );
        console.log(
            `Step 2/4: Brands — total in Excel: ${brandNamesInExcel.length}, new to create: ${newBrandNames.length}`,
        );

        const toUpdate = uniqueRows.filter((r) =>
            productByCode.has(String(r["Kode Barang"]).trim()),
        );
        const toInsert = uniqueRows.filter(
            (r) => !productByCode.has(String(r["Kode Barang"]).trim()),
        );
        console.log(
            `Step 3/4: Products — to UPDATE: ${toUpdate.length}, to INSERT: ${toInsert.length}\n`,
        );

        console.log("Step 4/4: Preview of changes");
        if (toUpdate.length > 0) {
            console.log(`  Will UPDATE (sample 2):`);
            toUpdate.slice(0, 2).forEach((r, i) => {
                const code = String(r["Kode Barang"]).trim();
                console.log(`    [${i + 1}] code=${code}, name="${String(r["Nama Barang"]).trim()}", price=${toNumber(r["Harga Jual Umum"])}, brand="${r.Kategori}"`);
            });
        }
        if (toInsert.length > 0) {
            console.log(`  Will INSERT (sample 2):`);
            toInsert.slice(0, 2).forEach((r, i) => {
                const code = String(r["Kode Barang"]).trim();
                console.log(`    [${i + 1}] code=${code}, name="${String(r["Nama Barang"]).trim()}", price=${toNumber(r["Harga Jual Umum"])}, brand="${r.Kategori}"`);
            });
        }
        console.log();

        if (!apply) {
            console.log("════════════════════════════════════════════");
            console.log("DRY-RUN complete. No changes applied.");
            console.log("To execute, run: npx ts-node scripts/upsert-products.ts --apply");
            console.log("════════════════════════════════════════════");
            return;
        }

        console.log("════════════════════════════════════════════");
        console.log("APPLYING TO DATABASE...");
        console.log("════════════════════════════════════════════\n");

        // Create new brands
        if (newBrandNames.length > 0) {
            const newBrandsData = newBrandNames.map((name) => ({
                id: uuidv4(),
                name: name,
                createdBy: SEEDER_USER,
            }));
            await prisma.brand.createMany({ data: newBrandsData, skipDuplicates: true });
            for (const b of newBrandsData) {
                brandByNormName.set(normalizeBrand(b.name), { id: b.id, name: b.name });
            }
            console.log(`✓ Created ${newBrandsData.length} new brands\n`);
        }

        const resolveBrandId = (rawName: string | null | undefined): string | null => {
            if (!rawName) return null;
            const entry = brandByNormName.get(normalizeBrand(String(rawName).trim()));
            return entry?.id ?? null;
        };

        // INSERT new products in batches
        if (toInsert.length > 0) {
            console.log(`Inserting ${toInsert.length} new products...`);
            let insCount = 0;
            for (let i = 0; i < toInsert.length; i += INSERT_BATCH_SIZE) {
                const chunk = toInsert.slice(i, i + INSERT_BATCH_SIZE);
                const data = chunk.map((r) => {
                    const price = toNumber(r["Harga Jual Umum"])!;
                    const bulkPrice = toNumber(r["Harga Jual Grosir"]);
                    const hasBulk = bulkPrice !== null && bulkPrice > 0 && bulkPrice < price;
                    const purchasePrice = toNumber(r["Harga Pokok"]);
                    return {
                        name: String(r["Nama Barang"]).trim(),
                        code: String(r["Kode Barang"]).trim(),
                        price,
                        purchasePrice: purchasePrice !== null ? purchasePrice.toString() : null,
                        brandId: resolveBrandId(r.Kategori),
                        bulkDiscountEnabled: hasBulk,
                        bulkDiscountPrice: hasBulk ? bulkPrice : null,
                        minQuantityForDiscount: hasBulk ? DEFAULT_MIN_QTY_DISCOUNT : null,
                        unit: DEFAULT_UNIT,
                        createdBy: SEEDER_USER,
                    };
                });
                const result = await prisma.product.createMany({
                    data,
                    skipDuplicates: true,
                });
                insCount += result.count;
                console.log(`  Insert batch ${Math.floor(i / INSERT_BATCH_SIZE) + 1}: +${result.count}`);
            }
            console.log(`✓ Inserted ${insCount} products\n`);
        }

        // UPDATE existing products one-by-one (only safe fields)
        if (toUpdate.length > 0) {
            console.log(`Updating ${toUpdate.length} existing products (this may take a few minutes)...`);
            let updCount = 0;
            let updErr = 0;
            for (let i = 0; i < toUpdate.length; i++) {
                const r = toUpdate[i];
                const code = String(r["Kode Barang"]).trim();
                const price = toNumber(r["Harga Jual Umum"])!;
                const bulkPrice = toNumber(r["Harga Jual Grosir"]);
                const hasBulk = bulkPrice !== null && bulkPrice > 0 && bulkPrice < price;
                const purchasePrice = toNumber(r["Harga Pokok"]);

                try {
                    await prisma.product.update({
                        where: { code },
                        data: {
                            name: String(r["Nama Barang"]).trim(),
                            price,
                            purchasePrice: purchasePrice !== null ? purchasePrice.toString() : null,
                            brandId: resolveBrandId(r.Kategori),
                            bulkDiscountEnabled: hasBulk,
                            bulkDiscountPrice: hasBulk ? bulkPrice : null,
                            minQuantityForDiscount: hasBulk ? DEFAULT_MIN_QTY_DISCOUNT : null,
                            updatedBy: SEEDER_USER,
                            // NOT touching: stock, imageUrl, categoryId, description, discountPrice
                        },
                    });
                    updCount++;
                } catch (e: any) {
                    updErr++;
                    if (updErr <= 3) {
                        console.warn(`  ⚠ Update failed for code=${code}: ${e.message}`);
                    }
                }
                if ((i + 1) % 500 === 0 || i === toUpdate.length - 1) {
                    console.log(`  Progress: ${i + 1}/${toUpdate.length} (✓ ${updCount}, ✗ ${updErr})`);
                }
            }
            console.log(`✓ Updated ${updCount}, errors: ${updErr}\n`);
        }

        console.log("════════════════════════════════════════════");
        console.log("✓ DONE!");
        console.log(`  Inserted: ${toInsert.length}`);
        console.log(`  Updated:  ${toUpdate.length}`);
        console.log(`  New brands: ${newBrandNames.length}`);
        console.log("════════════════════════════════════════════");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("\n✗ FAILED:", err.message);
    process.exit(1);
});
