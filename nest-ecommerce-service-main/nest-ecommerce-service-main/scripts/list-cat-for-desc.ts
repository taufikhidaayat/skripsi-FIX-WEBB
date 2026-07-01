import { PrismaClient } from "@prisma/client";

// Categories (with product counts) among products that have a description,
// to design category-aware description templates.
async function main() {
    const prisma = new PrismaClient();
    try {
        const rows = await prisma.product.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: { category: { select: { name: true } } },
        });
        const counts = new Map<string, number>();
        for (const r of rows) {
            const c = r.category?.name ?? "(no category)";
            counts.set(c, (counts.get(c) ?? 0) + 1);
        }
        console.log("Category distribution (products with description):");
        for (const [c, n] of [...counts.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`  ${String(n).padStart(5)}  ${c}`);
        }
    } finally {
        await prisma.$disconnect();
    }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
