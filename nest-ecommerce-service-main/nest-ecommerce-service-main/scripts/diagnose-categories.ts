import { PrismaClient } from "@prisma/client";

// Read-only diagnostics for category accuracy.
async function main() {
    const prisma = new PrismaClient();
    try {
        // 1) Full category list with product counts
        const cats = await prisma.category.findMany({
            select: { name: true, _count: { select: { products: true } } },
            orderBy: { products: { _count: "desc" } },
        });
        console.log(`Categories (${cats.length}):`);
        for (const c of cats) console.log(`  ${String(c._count.products).padStart(5)}  ${c.name}`);

        // 2) Mis-categorization probes: products whose name strongly implies a type,
        //    grouped by their CURRENT category. If a "sabun" shows up under a snack
        //    category, that's the problem the user is worried about.
        const probes: [string, RegExp][] = [
            ["sabun", /\bsabun\b|lifebuoy|lifebouy|\blux\b|shinzui|\bnuvo\b|asepso/i],
            ["sampo/shampoo", /shampo|shampoo|sunsilk|pantene|rejoice|\bclear /i],
            ["kopi", /\bkopi\b|kapal api|nescafe|torabika|good ?day/i],
            ["mie instan", /indomie|mie sedaap|sarimi|supermi|pop ?mie/i],
            ["popok/pembalut", /popok|pampers|mamypoko|sweety|pembalut|softex|laurier/i],
            ["rokok", /rokok|gudang garam|sampoerna|djarum|marlboro|surya|magnum filter/i],
        ];
        for (const [label, re] of probes) {
            const matches = await prisma.product.findMany({
                where: { name: { contains: "" } },
                select: { name: true, category: { select: { name: true } } },
            }).then((all) => all.filter((p) => re.test(p.name)));
            const byCat = new Map<string, number>();
            for (const m of matches) byCat.set(m.category?.name ?? "(none)", (byCat.get(m.category?.name ?? "(none)") ?? 0) + 1);
            const dist = [...byCat.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}:${n}`).join("  ");
            console.log(`\nPROBE "${label}" (${matches.length} produk) → ${dist}`);
        }
    } finally {
        await prisma.$disconnect();
    }
}
main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
