import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import { classifyStrict } from "./category-rules";

/**
 * Perbaikan TERARAH: produk yang terlanjur ber-kategori "Air Mineral" padahal
 * bukan air mineral — efek keyword lama yang kelewat rakus ("aqua" ikut cocok ke
 * "aquarium" → Yupi Aquarium Box; "vit " ikut cocok ke "go-vit" → Govit).
 *
 * Skrip ini HANYA menilai ulang produk di kategori "Air Mineral" dengan aturan
 * terbaru (classifyStrict). Yang hasilnya BUKAN "Air Mineral" dipindahkan ke
 * kategori prediksinya, atau "Lainnya" jika tidak ada yang cocok. Kategori lain
 * tidak disentuh sama sekali, jadi aman (tidak seperti recategorize --fix-conflicts
 * yang menilai ulang SEMUA produk).
 *
 *   (default) DRY-RUN : tampilkan rencana, tidak menulis apa pun
 *   --apply           : terapkan perpindahan
 */

const SCRIPT_USER = "fix-air-mineral-script";
const SOURCE = "Air Mineral";
const FALLBACK = "Lainnya";

async function main() {
    const apply = process.argv.includes("--apply");
    const prisma = new PrismaClient();
    try {
        const cat = await prisma.category.findUnique({
            where: { name: SOURCE },
            select: { id: true },
        });
        if (!cat) {
            console.log(`Kategori "${SOURCE}" tidak ditemukan — tidak ada yang dikerjakan.`);
            return;
        }

        const products = await prisma.product.findMany({
            where: { categoryId: cat.id },
            select: { id: true, code: true, name: true },
            orderBy: { name: "asc" },
        });

        type Move = { id: string; code: string | null; name: string; to: string };
        const moves: Move[] = [];
        for (const p of products) {
            const predicted = classifyStrict(p.name);
            if (predicted !== SOURCE) {
                moves.push({ id: p.id, code: p.code, name: p.name, to: predicted ?? FALLBACK });
            }
        }

        console.log(`Kategori "${SOURCE}": ${products.length} produk — salah kategori: ${moves.length}\n`);

        const dist = new Map<string, number>();
        for (const m of moves) dist.set(m.to, (dist.get(m.to) ?? 0) + 1);
        console.log("Tujuan perpindahan:");
        for (const [c, n] of [...dist.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`  ${String(n).padStart(4)}  -> ${c}`);
        }

        console.log("\nDaftar produk:");
        for (const m of moves) {
            console.log(`  [${m.code ?? "-"}] ${m.name}  ->  ${m.to}`);
        }

        if (!apply) {
            console.log(`\nDRY-RUN saja — tidak ada perubahan.`);
            console.log(`Untuk terapkan: npx ts-node scripts/fix-air-mineral.ts --apply`);
            return;
        }

        if (moves.length === 0) {
            console.log("\nTidak ada yang perlu dipindah.");
            return;
        }

        // Pastikan kategori target ada (buat kalau belum).
        const targetNames = [...new Set(moves.map((m) => m.to))];
        const existing = await prisma.category.findMany({
            where: { name: { in: targetNames } },
            select: { id: true, name: true },
        });
        const catMap = new Map(existing.map((c) => [c.name, c.id]));
        const missing = targetNames.filter((n) => !catMap.has(n));
        if (missing.length) {
            const data = missing.map((name) => ({ id: uuidv4(), name, createdBy: SCRIPT_USER }));
            await prisma.category.createMany({ data, skipDuplicates: true });
            for (const c of data) catMap.set(c.name, c.id);
            console.log(`  Buat kategori baru: ${missing.join(", ")}`);
        }

        // Update per target (batch).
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
                await prisma.product.updateMany({
                    where: { id: { in: chunk } },
                    data: { categoryId: catId, updatedBy: SCRIPT_USER },
                });
            }
            console.log(`  ${target}: ${ids.length}`);
        }
        console.log(`\n✓ DONE.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
