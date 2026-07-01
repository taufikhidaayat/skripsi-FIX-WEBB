import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import { classifyStrict } from "./category-rules";

/**
 * Perbaikan TERARAH lanjutan: setelah aturan keyword dirapikan (regex batas-kata,
 * lihat category-rules.ts), nilai ulang produk di kategori-kategori yang DULU kena
 * salah-cocok keyword tengah-kata (roma/aroma, pel/apel, tali/crystaline, dst).
 *
 * Hanya kategori di SOURCE yang dipindai. Produk yang classifyStrict-nya kini beda
 * dipindahkan ke kategori yang benar (atau "Lainnya" bila tak ada yang cocok).
 *
 *   (default) DRY-RUN : tampilkan rencana, tidak menulis
 *   --apply           : terapkan
 */

const SCRIPT_USER = "fix-weak-cat-script";
const FALLBACK = "Lainnya";
const SOURCE = [
    "Biskuit & Wafer",
    "Peralatan & Rumah Tangga",
    "Snack & Cemilan",
    "Kopi",
    "Deterjen & Pencuci",
    "Skincare & Kosmetik",
    "Obat-obatan",
    "Ikan & Daging Kaleng",
    "Bumbu Dapur & Saus",
    "Susu Dewasa & Lansia",
    "Minuman Serbuk & Sirup",
];

async function main() {
    const apply = process.argv.includes("--apply");
    const prisma = new PrismaClient();
    try {
        const cats = await prisma.category.findMany({
            where: { name: { in: SOURCE } },
            select: { id: true, name: true },
        });
        const catIds = cats.map((c) => c.id);

        const products = await prisma.product.findMany({
            where: { categoryId: { in: catIds } },
            select: { id: true, code: true, name: true, category: { select: { name: true } } },
            orderBy: { name: "asc" },
        });

        type Move = { id: string; code: string | null; name: string; from: string; to: string };
        const moves: Move[] = [];
        for (const p of products) {
            const cur = p.category?.name ?? "(none)";
            const to = classifyStrict(p.name) ?? FALLBACK;
            if (to !== cur) moves.push({ id: p.id, code: p.code, name: p.name, from: cur, to });
        }

        console.log(`Dipindai ${products.length} produk di ${SOURCE.length} kategori — perlu pindah: ${moves.length}\n`);
        const dist = new Map<string, number>();
        for (const m of moves) {
            const key = `${m.from}  ->  ${m.to}`;
            dist.set(key, (dist.get(key) ?? 0) + 1);
        }
        console.log("Ringkasan (dari -> ke):");
        for (const [k, n] of [...dist.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${k}`);

        console.log("\nDaftar produk:");
        for (const m of moves) console.log(`  [${m.from} -> ${m.to}] ${m.name}`);

        if (!apply) {
            console.log(`\nDRY-RUN saja — tidak ada perubahan.`);
            console.log(`Untuk terapkan: npx ts-node scripts/fix-weak-categories.ts --apply`);
            return;
        }
        if (moves.length === 0) {
            console.log("\nTidak ada yang perlu dipindah.");
            return;
        }

        const targetNames = [...new Set(moves.map((m) => m.to))];
        const existing = await prisma.category.findMany({ where: { name: { in: targetNames } }, select: { id: true, name: true } });
        const catMap = new Map(existing.map((c) => [c.name, c.id]));
        const missing = targetNames.filter((n) => !catMap.has(n));
        if (missing.length) {
            const data = missing.map((name) => ({ id: uuidv4(), name, createdBy: SCRIPT_USER }));
            await prisma.category.createMany({ data, skipDuplicates: true });
            for (const c of data) catMap.set(c.name, c.id);
            console.log(`  Buat kategori baru: ${missing.join(", ")}`);
        }

        const byTarget = new Map<string, string[]>();
        for (const m of moves) {
            const arr = byTarget.get(m.to) ?? [];
            arr.push(m.id);
            byTarget.set(m.to, arr);
        }
        console.log(`\nAPPLYING ${moves.length} perpindahan...`);
        for (const [target, ids] of byTarget) {
            const catId = catMap.get(target)!;
            for (let i = 0; i < ids.length; i += 1000) {
                const chunk = ids.slice(i, i + 1000);
                await prisma.product.updateMany({ where: { id: { in: chunk } }, data: { categoryId: catId, updatedBy: SCRIPT_USER } });
            }
            console.log(`  ${target}: ${ids.length}`);
        }
        console.log(`\n✓ DONE.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
