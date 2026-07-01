import { PrismaClient } from "@prisma/client";

const TARGET_STOCK_FROM = 0;
const TARGET_STOCK_TO = 100;

async function main() {
    const apply = process.argv.includes("--apply");
    const mode = apply ? "APPLY" : "DRY-RUN";

    console.log("════════════════════════════════════════════");
    console.log(`Set Default Stock (${TARGET_STOCK_FROM} → ${TARGET_STOCK_TO}) — Mode: ${mode}`);
    console.log("════════════════════════════════════════════\n");

    const prisma = new PrismaClient();
    try {
        const matchCount = await prisma.product.count({
            where: { stock: TARGET_STOCK_FROM },
        });
        console.log(`Products with stock = ${TARGET_STOCK_FROM}: ${matchCount}`);

        if (matchCount === 0) {
            console.log("\nNothing to update.");
            return;
        }

        const sample = await prisma.product.findMany({
            where: { stock: TARGET_STOCK_FROM },
            select: { code: true, name: true, stock: true },
            take: 3,
        });
        console.log("\nSample (first 3):");
        sample.forEach((p, i) => {
            console.log(`  [${i + 1}] code=${p.code}, name="${p.name}", stock=${p.stock} → ${TARGET_STOCK_TO}`);
        });
        console.log();

        if (!apply) {
            console.log("════════════════════════════════════════════");
            console.log("DRY-RUN: No changes applied.");
            console.log("Run with --apply to execute the update.");
            console.log("════════════════════════════════════════════");
            return;
        }

        console.log("Updating...");
        const result = await prisma.product.updateMany({
            where: { stock: TARGET_STOCK_FROM },
            data: { stock: TARGET_STOCK_TO, updatedBy: "seeder-script" },
        });
        console.log(`\n✓ Updated ${result.count} products: stock ${TARGET_STOCK_FROM} → ${TARGET_STOCK_TO}`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
