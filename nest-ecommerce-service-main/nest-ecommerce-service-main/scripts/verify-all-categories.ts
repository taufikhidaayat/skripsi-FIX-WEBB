import { PrismaClient } from "@prisma/client";

async function main() {
    const prisma = new PrismaClient();
    try {
        const cats = await prisma.category.findMany({
            select: { name: true, _count: { select: { products: true } } },
            orderBy: { name: "asc" },
        });

        console.log("════════════════════════════════════════════════════════════");
        console.log(`Total kategori di DB: ${cats.length}`);
        console.log("════════════════════════════════════════════════════════════\n");

        const withProducts = cats.filter((c) => c._count.products > 0);
        const empty = cats.filter((c) => c._count.products === 0);

        console.log(`✓ Berproduk: ${withProducts.length}`);
        console.log(`✗ Kosong:    ${empty.length}\n`);

        console.log("── Berproduk (akan tampil ke pelanggan dengan isi) ──");
        for (const c of withProducts) {
            console.log(`  ${c.name.padEnd(35)} → ${c._count.products} produk`);
        }

        if (empty.length > 0) {
            console.log("\n── Kosong (klik akan tampil halaman kosong) ──");
            for (const c of empty) {
                console.log(`  ${c.name}`);
            }
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
