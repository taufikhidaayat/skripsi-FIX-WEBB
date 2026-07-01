import { PrismaClient } from "@prisma/client";

async function main() {
    const p = new PrismaClient();
    try {
        const cats = await p.category.findMany({
            select: { name: true, _count: { select: { products: true } } },
            orderBy: { name: "asc" },
        });
        console.log(`Total kategori: ${cats.length}\n`);
        cats.forEach((c) => {
            console.log(`  • ${c.name.padEnd(40)}  (${c._count.products} produk)`);
        });
    } finally {
        await p.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err);
    process.exit(1);
});
