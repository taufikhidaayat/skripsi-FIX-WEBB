import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import * as fs from "fs";
import * as path from "path";
import { classifyStrict } from "./category-rules";

/**
 * Smart re-categorization:
 *   (a) ASSIGN: products in General/Lainnya/none -> keyword category, else Lainnya
 *   (b) MERGE:  junk/duplicate categories -> canonical
 *   (c) CONFLICT: product in a specific category whose name strongly implies a
 *       DIFFERENT specific category -> reported for review (applied only with
 *       --fix-conflicts, since the existing category is often already correct)
 *
 * Then deletes emptied junk categories (incl. "General").
 *
 *   --test? no. default = DRY-RUN. --apply = apply (a)+(b). --fix-conflicts also (c).
 */
const SCRIPT_USER = "recat-script";

// Treated as "needs (re)categorization".
const UNCAT = new Set(["General", "Lainnya", null as unknown as string]);
// Junk/duplicate categories -> canonical target.
const MERGE: Record<string, string> = {
    "Snacks": "Snack & Cemilan",
    "Pasta Gigi & Mulut": "Pasta Gigi & Sikat",
    "Personal Care": "Skincare & Kosmetik",
};
// Categories to delete once empty.
// NOTE: "Galeri Maduku" sengaja TIDAK didaftarkan di sini — itu kategori unggulan
// yang di-hardcode sebagai kartu & banner di storefront, jadi harus selalu ada
// di DB meski sedang kosong (kalau dihapus, kartunya nyangkut tanpa produk).
const DELETE_WHEN_EMPTY = new Set(["General", "Snacks", "Pasta Gigi & Mulut", "Personal Care"]);
const FALLBACK = "Lainnya";

async function main() {
    const apply = process.argv.includes("--apply");
    const fixConflicts = process.argv.includes("--fix-conflicts");
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: { id: true, name: true, category: { select: { name: true } } },
        });

        type Move = { id: string; name: string; from: string; to: string };
        const assigns: Move[] = [];
        const merges: Move[] = [];
        const conflicts: Move[] = [];

        for (const p of products) {
            const cur = p.category?.name ?? "(none)";
            const predicted = classifyStrict(p.name); // specific category or null

            if (UNCAT.has(p.category?.name ?? (null as unknown as string)) || !p.category) {
                const to = predicted ?? FALLBACK;
                if (to !== cur) assigns.push({ id: p.id, name: p.name, from: cur, to });
            } else if (MERGE[cur]) {
                merges.push({ id: p.id, name: p.name, from: cur, to: MERGE[cur] });
            } else if (predicted && predicted !== cur) {
                conflicts.push({ id: p.id, name: p.name, from: cur, to: predicted });
            }
        }

        // Previews
        const w = (file: string, rows: Move[]) =>
            fs.writeFileSync(path.join(__dirname, file),
                ["name\tfrom\tto", ...rows.map((r) => `${r.name}\t${r.from}\t${r.to}`)].join("\n"), "utf8");
        w("recat-assign.tsv", assigns);
        w("recat-merge.tsv", merges);
        w("recat-conflicts.tsv", conflicts);

        const dist = (rows: Move[]) => {
            const m = new Map<string, number>();
            for (const r of rows) m.set(r.to, (m.get(r.to) ?? 0) + 1);
            return [...m.entries()].sort((a, b) => b[1] - a[1]);
        };

        console.log("══════════ RE-CATEGORIZATION PLAN (dry) ══════════");
        console.log(`(a) ASSIGN General/Lainnya/none -> category: ${assigns.length}`);
        for (const [c, n] of dist(assigns)) console.log(`      ${String(n).padStart(5)}  ${c}`);
        const toLainnya = assigns.filter((a) => a.to === FALLBACK).length;
        console.log(`    (of which still no-match -> Lainnya: ${toLainnya})`);
        console.log(`(b) MERGE junk categories: ${merges.length}`);
        for (const [c, n] of dist(merges)) console.log(`      ${String(n).padStart(5)}  ${c}`);
        console.log(`(c) CONFLICT specific->different specific (REVIEW): ${conflicts.length}`);
        for (const [c, n] of dist(conflicts).slice(0, 12)) console.log(`      ${String(n).padStart(5)}  -> ${c}`);
        console.log(`\nPreviews: recat-assign.tsv, recat-merge.tsv, recat-conflicts.tsv`);

        if (!apply) {
            console.log("\nDRY-RUN. To apply (a)+(b): --apply   |   also (c): --apply --fix-conflicts");
            return;
        }

        const toApply = [...assigns, ...merges, ...(fixConflicts ? conflicts : [])];
        console.log(`\nAPPLYING ${toApply.length} moves${fixConflicts ? " (incl. conflicts)" : ""}...`);

        // Ensure target categories exist.
        const targetNames = [...new Set(toApply.map((m) => m.to))];
        const existing = await prisma.category.findMany({ where: { name: { in: targetNames } }, select: { id: true, name: true } });
        const catMap = new Map(existing.map((c) => [c.name, c.id]));
        const missing = targetNames.filter((n) => !catMap.has(n));
        if (missing.length) {
            const data = missing.map((name) => ({ id: uuidv4(), name, createdBy: SCRIPT_USER }));
            await prisma.category.createMany({ data, skipDuplicates: true });
            for (const c of data) catMap.set(c.name, c.id);
            console.log(`  Created categories: ${missing.join(", ")}`);
        }

        // Group by target, batch updateMany.
        const byTarget = new Map<string, string[]>();
        for (const m of toApply) (byTarget.get(m.to) ?? byTarget.set(m.to, []).get(m.to)!).push(m.id);
        for (const [cat, ids] of byTarget) {
            const catId = catMap.get(cat)!;
            for (let i = 0; i < ids.length; i += 1000) {
                const chunk = ids.slice(i, i + 1000);
                await prisma.product.updateMany({ where: { id: { in: chunk } }, data: { categoryId: catId, updatedBy: SCRIPT_USER } });
            }
            console.log(`  ${cat}: ${ids.length}`);
        }

        // Delete emptied junk categories.
        console.log("Cleaning up empty junk categories...");
        for (const name of DELETE_WHEN_EMPTY) {
            const cat = await prisma.category.findUnique({ where: { name }, select: { id: true, _count: { select: { products: true } } } });
            if (cat && cat._count.products === 0) {
                await prisma.category.delete({ where: { id: cat.id } });
                console.log(`  ✓ Deleted empty category "${name}"`);
            } else if (cat) {
                console.log(`  · Kept "${name}" (${cat._count.products} produk masih ada)`);
            }
        }
        console.log("\n✓ DONE.");
    } finally {
        await prisma.$disconnect();
    }
}
main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
