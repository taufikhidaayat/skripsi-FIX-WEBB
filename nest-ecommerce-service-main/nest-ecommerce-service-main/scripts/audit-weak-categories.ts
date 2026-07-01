import { PrismaClient } from "@prisma/client";
import { CATEGORY_RULES, FORCED_OVERRIDES } from "./category-rules";

/**
 * AUDIT (read-only): cari produk yang kategorinya ditentukan oleh kecocokan
 * keyword yang nyangkut di TENGAH kata — pola bug "vit" di "go-vit" / "aqua" di
 * "aqua-rium". Tidak mengubah apa pun, hanya melaporkan.
 *
 *   - "cur"       = kategori produk saat ini di DB
 *   - "predicted" = kategori yang dipilih classifyStrict via match lemah itu
 *   Jika cur == predicted → kemungkinan besar SALAH KATEGORI aktif (perlu cek).
 */

const LETTER = /[a-z0-9]/;

// true jika SEMUA kemunculan kw di lc nempel di tengah kata (tidak ada yang di batas kata).
function onlyWeakOccurrences(lc: string, kw: string): boolean {
    let i = lc.indexOf(kw);
    if (i === -1) return false;
    while (i !== -1) {
        const before = i > 0 ? lc[i - 1] : "";
        const after = i + kw.length < lc.length ? lc[i + kw.length] : "";
        const weakStart = LETTER.test(kw[0]) && !!before && LETTER.test(before);
        const weakEnd = LETTER.test(kw[kw.length - 1]) && !!after && LETTER.test(after);
        if (!weakStart && !weakEnd) return false; // ada kemunculan yang bersih
        i = lc.indexOf(kw, i + 1);
    }
    return true;
}

function weakDecider(name: string): { category: string; keyword: string } | null {
    const lc = name.toLowerCase();
    // Cermin classifyStrict: decider presisi ini tidak pernah "lemah".
    for (const o of FORCED_OVERRIDES) if (lc.includes(o.matchKeyword)) return null;
    if (lc.includes("wafer") || lc.includes("malkist")) return null;
    if (/\bvit\s+(?:botol|gelas|galon|karton|\d)/.test(lc)) return null;
    // Keyword rule pertama yang cocok menentukan kategori.
    for (const rule of CATEGORY_RULES) {
        for (const kw of rule.keywords) {
            const matches = typeof kw === "string" ? lc.includes(kw) : kw.test(lc);
            if (!matches) continue;
            if (typeof kw !== "string") return null; // regex = batas kata, bukan match lemah
            return onlyWeakOccurrences(lc, kw) ? { category: rule.name, keyword: kw } : null;
        }
    }
    return null;
}

async function main() {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: { id: true, code: true, name: true, category: { select: { name: true } } },
        });
        type Flag = { name: string; cur: string; predicted: string; keyword: string };
        const flags: Flag[] = [];
        for (const p of products) {
            const w = weakDecider(p.name);
            if (w) flags.push({ name: p.name, cur: p.category?.name ?? "(none)", predicted: w.category, keyword: w.keyword });
        }

        const byKw = new Map<string, Flag[]>();
        for (const f of flags) (byKw.get(f.keyword) ?? byKw.set(f.keyword, []).get(f.keyword)!).push(f);

        console.log(`Total produk: ${products.length}`);
        console.log(`Kategori ditentukan match di tengah kata (rawan salah): ${flags.length}\n`);
        for (const [kw, arr] of [...byKw.entries()].sort((a, b) => b[1].length - a[1].length)) {
            const active = arr.filter((f) => f.cur === f.predicted).length;
            console.log(`  "${kw}" -> ${arr[0].predicted}  (${arr.length} produk, ${active} aktif di kategori itu)`);
            for (const f of arr.slice(0, 8)) console.log(`       [cur: ${f.cur}] ${f.name}`);
            if (arr.length > 8) console.log(`       ... (+${arr.length - 8})`);
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
