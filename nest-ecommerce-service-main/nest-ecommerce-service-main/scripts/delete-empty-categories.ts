import { PrismaClient } from "@prisma/client";

const TO_DELETE = [
    "Beverages",
    "Bread & Bakery",
    "Dairy Products",
    "Home Essentials",
    "Instant Food",
    "Air Mineral & Minuman",
    "Minuman Ringan",
];

async function main() {
    const apply = process.argv.includes("--apply");
    const mode = apply ? "APPLY" : "DRY-RUN";

    console.log("════════════════════════════════════════════");
    console.log(`Delete Empty Categories — Mode: ${mode}`);
    console.log("════════════════════════════════════════════\n");

    const prisma = new PrismaClient();
    try {
        const cats = await prisma.category.findMany({
            where: { name: { in: TO_DELETE } },
            select: { id: true, name: true, _count: { select: { products: true } } },
        });

        console.log("Target untuk dihapus:");
        for (const c of cats) {
            const safety = c._count.products > 0 ? `⚠️ SKIP (ada ${c._count.products} produk!)` : "✓ Aman dihapus";
            console.log(`  ${c.name.padEnd(35)} → ${safety}`);
        }
        console.log();

        const toDelete = cats.filter((c) => c._count.products === 0);
        console.log(`Aman dihapus: ${toDelete.length} / ${cats.length}\n`);

        if (!apply) {
            console.log("DRY-RUN. Run with --apply to execute.");
            return;
        }

        for (const c of toDelete) {
            await prisma.category.delete({ where: { id: c.id } });
            console.log(`  ✓ Deleted: ${c.name}`);
        }
        console.log(`\n✓ Done. Deleted ${toDelete.length} categories.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
