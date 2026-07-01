import { PrismaClient } from "@prisma/client";

// Read-only: state of brand descriptions + each brand's dominant product
// category (to theme generated descriptions later).
async function main() {
    const prisma = new PrismaClient();
    try {
        const total = await prisma.brand.count();
        const withDesc = await prisma.brand.count({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
        });
        console.log(`Total brands:           ${total}`);
        console.log(`With description:        ${withDesc}`);
        console.log(`Empty/null description:  ${total - withDesc}\n`);

        const grouped = await prisma.brand.groupBy({
            by: ["description"],
            _count: { _all: true },
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            orderBy: { _count: { description: "desc" } },
            take: 15,
        });
        console.log("Top distinct brand descriptions:");
        for (const g of grouped) console.log(`  [${g._count._all}x] ${(g.description ?? "").slice(0, 80)}`);

        const distinct = await prisma.brand.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: { description: true }, distinct: ["description"],
        });
        console.log(`\nTotal DISTINCT: ${distinct.length}`);

        // Per-brand dominant category (top by product count)
        const brands = await prisma.brand.findMany({
            select: {
                name: true,
                description: true,
                products: { select: { category: { select: { name: true } } } },
            },
            orderBy: { name: "asc" },
        });
        console.log(`\nSample brands -> dominant category (product count):`);
        for (const b of brands.slice(0, 25)) {
            const catCount = new Map<string, number>();
            for (const p of b.products) {
                const c = p.category?.name ?? "(none)";
                catCount.set(c, (catCount.get(c) ?? 0) + 1);
            }
            const top = [...catCount.entries()].sort((a, b) => b[1] - a[1])[0];
            const desc = b.description ? "HAS" : "empty";
            console.log(`  ${b.name.padEnd(28)} n=${String(b.products.length).padStart(4)}  top=${top ? `${top[0]} (${top[1]})` : "-"}  [${desc}]`);
        }
    } finally {
        await prisma.$disconnect();
    }
}
main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
