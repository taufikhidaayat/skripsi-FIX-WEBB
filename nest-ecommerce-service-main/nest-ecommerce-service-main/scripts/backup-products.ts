import { PrismaClient } from "@prisma/client";

async function main() {
    const prisma = new PrismaClient();

    try {
        const ts = new Date().toISOString().replace(/[-:T.]/g, "").slice(0, 14);
        const productBackup = `mst_products_backup_${ts}`;
        const brandBackup = `mst_brands_backup_${ts}`;

        console.log("════════════════════════════════════════════");
        console.log("Backup Products & Brands");
        console.log("════════════════════════════════════════════\n");

        console.log(`Creating: ${productBackup}`);
        await prisma.$executeRawUnsafe(
            `CREATE TABLE "${productBackup}" AS SELECT * FROM mst_products`,
        );
        const productCountResult = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
            `SELECT COUNT(*)::bigint as count FROM "${productBackup}"`,
        );
        console.log(`  ✓ Backed up ${productCountResult[0].count} products\n`);

        console.log(`Creating: ${brandBackup}`);
        await prisma.$executeRawUnsafe(
            `CREATE TABLE "${brandBackup}" AS SELECT * FROM mst_brands`,
        );
        const brandCountResult = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
            `SELECT COUNT(*)::bigint as count FROM "${brandBackup}"`,
        );
        console.log(`  ✓ Backed up ${brandCountResult[0].count} brands\n`);

        console.log("════════════════════════════════════════════");
        console.log("✓ Backup complete");
        console.log("════════════════════════════════════════════");
        console.log(`To restore if needed:`);
        console.log(`  TRUNCATE mst_products CASCADE;`);
        console.log(`  INSERT INTO mst_products SELECT * FROM "${productBackup}";`);
        console.log(`  -- (similarly for brands)`);
        console.log(`\nTo drop backups later (after verification):`);
        console.log(`  DROP TABLE "${productBackup}";`);
        console.log(`  DROP TABLE "${brandBackup}";`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    if (err.message?.includes("already exists")) {
        console.error("  (backup table already exists — wait 1 minute and try again, or drop the old backup first)");
    }
    process.exit(1);
});
