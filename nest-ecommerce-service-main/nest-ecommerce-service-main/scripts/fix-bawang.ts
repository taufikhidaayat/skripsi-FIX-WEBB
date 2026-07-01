import { PrismaClient } from "@prisma/client";

/**
 * One-off repair: fix "bw"/"bwg" that an earlier normalization run wrongly
 * expanded to "Body Wash" in noodle/instant-food product names — there they
 * mean "Bawang" (onion). e.g. "Indomie Ayam Body Wash" -> "Indomie Ayam Bawang".
 *
 * Only names with a food/noodle signal are touched, so real toiletries
 * (Lifebuoy / Dettol / Lux / Nuvo "Body Wash" ...) are never changed.
 *
 * The root cause is fixed in normalize-products.ts (bw/bwg are now
 * context-aware); this script just repairs rows already in the DB.
 *
 *   (default) DRY-RUN: list affected rows, no writes
 *   --apply            apply the rename
 */

const SCRIPT_USER = "fix-bawang-script";

// Keep in sync with FOOD_SIGNAL_RE in normalize-products.ts.
const FOOD_SIGNAL_RE =
    /\b(indomie|supermie?|sarimie?|mie|mi|bihun(?:ku)?|sukses|seda+p|gaga|samyang|alhami|nissin|lemonilo|kwetiau|soun|misoa)\b/i;

function repairName(name: string): string {
    return name
        .replace(/\bBody Wash\b/gi, "Bawang")
        .replace(/\bBWG\b/gi, "Bawang")
        .replace(/\s+/g, " ")
        .trim();
}

async function main() {
    const apply = process.argv.includes("--apply");
    const prisma = new PrismaClient();
    try {
        const candidates = await prisma.product.findMany({
            where: {
                OR: [
                    { name: { contains: "Body Wash", mode: "insensitive" } },
                    { name: { contains: "BWG", mode: "insensitive" } },
                ],
            },
            select: { id: true, code: true, name: true },
            orderBy: { name: "asc" },
        });

        const changes = candidates
            .filter((p) => FOOD_SIGNAL_RE.test(p.name))
            .map((p) => ({ ...p, newName: repairName(p.name) }))
            .filter((p) => p.newName !== p.name);

        console.log(
            `Scanned ${candidates.length} "Body Wash"/"BWG" products — ` +
                `${changes.length} are food-context and will be fixed:\n`,
        );
        for (const c of changes) {
            console.log(`  [${c.code ?? "-"}] ${c.name}  ->  ${c.newName}`);
        }

        if (!apply) {
            console.log(`\nDRY-RUN only — no changes applied.`);
            console.log(`To apply: npx ts-node scripts/fix-bawang.ts --apply`);
            return;
        }

        console.log(`\nAPPLYING...`);
        for (const c of changes) {
            await prisma.product.update({
                where: { id: c.id },
                data: { name: c.newName, updatedBy: SCRIPT_USER },
            });
        }
        console.log(`\n✓ DONE — ${changes.length} products renamed.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
