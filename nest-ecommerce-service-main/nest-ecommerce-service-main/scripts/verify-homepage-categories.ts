import { PrismaClient } from "@prisma/client";

const HOMEPAGE_TARGETS = [
    { card: "Galeri Maduku", dbCategory: "galeri maduku" },
    { card: "Roti & Selai (bread)", dbCategory: "roti & selai" },
    { card: "Minuman (beverages)", dbCategory: "minuman ringan & isotonik" },
    { card: "Mie Instan (instantFood)", dbCategory: "mie instan" },
    { card: "Camilan (snacks)", dbCategory: "snack & cemilan" },
    { card: "Kebutuhan Rumah (homeEssentials)", dbCategory: "peralatan & rumah tangga" },
    { card: "Perawatan Pribadi (personalCare)", dbCategory: "skincare & kosmetik" },
    { card: "Produk Susu (dairyProducts)", dbCategory: "susu cair & bubuk" },
];

async function main() {
    const prisma = new PrismaClient();
    try {
        const allCategories = await prisma.category.findMany({
            select: { name: true, _count: { select: { products: true } } },
        });
        const catMap = new Map(allCategories.map((c) => [c.name.toLowerCase(), c]));

        console.log("════════════════════════════════════════════════════════════");
        console.log("Homepage Category Cards → DB Match Check");
        console.log("════════════════════════════════════════════════════════════\n");

        for (const t of HOMEPAGE_TARGETS) {
            const found = catMap.get(t.dbCategory);
            if (found) {
                console.log(`✓ ${t.card}`);
                console.log(`  → "${found.name}" (${found._count.products} produk)\n`);
            } else {
                console.log(`✗ ${t.card}`);
                console.log(`  → "${t.dbCategory}" TIDAK DITEMUKAN di DB!\n`);

                // Try to find similar
                const candidates = allCategories
                    .filter((c) => {
                        const lc = c.name.toLowerCase();
                        const target = t.dbCategory.toLowerCase();
                        return target.split(/[\s&]+/).some((word) => word.length > 2 && lc.includes(word));
                    })
                    .slice(0, 3);
                if (candidates.length > 0) {
                    console.log(`  Possible matches in DB:`);
                    candidates.forEach((c) => console.log(`    - "${c.name}" (${c._count.products} produk)`));
                    console.log();
                }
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
