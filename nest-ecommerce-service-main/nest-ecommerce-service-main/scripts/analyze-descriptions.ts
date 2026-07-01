import { PrismaClient } from "@prisma/client";

// Read-only: understand the current state of product descriptions.
async function main() {
    const prisma = new PrismaClient();
    try {
        const total = await prisma.product.count();
        const withDesc = await prisma.product.count({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
        });
        const emptyDesc = total - withDesc;

        console.log(`Total products:        ${total}`);
        console.log(`With description:       ${withDesc}`);
        console.log(`Empty/null description: ${emptyDesc}\n`);

        // Distinct descriptions + counts
        const grouped = await prisma.product.groupBy({
            by: ["description"],
            _count: { _all: true },
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            orderBy: { _count: { description: "desc" } },
            take: 20,
        });
        console.log(`Top distinct descriptions (max 20 shown):`);
        for (const g of grouped) {
            const d = (g.description ?? "").slice(0, 90);
            console.log(`  [${g._count._all}x] ${d}`);
        }

        const distinctCount = await prisma.product.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: { description: true },
            distinct: ["description"],
        });
        console.log(`\nTotal DISTINCT descriptions: ${distinctCount.length}`);

        // Sample products that have a description (name + brand + category)
        const samples = await prisma.product.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: {
                name: true,
                description: true,
                brand: { select: { name: true } },
                category: { select: { name: true } },
            },
            take: 12,
        });
        console.log(`\nSample products with description:`);
        for (const s of samples) {
            console.log(`  • ${s.name}  [brand:${s.brand?.name ?? "-"} | cat:${s.category?.name ?? "-"}]`);
            console.log(`      desc: ${(s.description ?? "").slice(0, 100)}`);
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error("Failed:", e.message);
    process.exit(1);
});
