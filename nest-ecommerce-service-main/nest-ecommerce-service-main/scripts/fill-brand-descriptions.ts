import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

/**
 * Replace identical English brand descriptions with short, varied Indonesian
 * ones, themed by each brand's DOMINANT product category. Brands with an empty
 * description are left untouched. Deterministic per brand id -> idempotent.
 *
 *   --test / (default dry-run) / --apply
 */
const SCRIPT_USER = "brand-desc-script";

// Category -> brand-level noun phrase used in the description.
const BRAND_NOUN: Record<string, string> = {
    "Kopi": "kopi", "Teh": "teh",
    "Susu Cair & Bubuk": "susu", "Susu Dewasa & Lansia": "susu", "Susu Bayi & Formula": "susu & nutrisi bayi",
    "Keju & Olahan Susu": "keju & olahan susu", "Yogurt": "yogurt", "Mentega & Margarin": "mentega & margarin",
    "Minuman Serbuk & Sirup": "minuman serbuk & sirup", "Minuman Ringan & Isotonik": "minuman segar",
    "Air Mineral": "air mineral", "Sereal & Sarapan": "sereal & sarapan",
    "Biskuit & Wafer": "biskuit & wafer", "Coklat & Permen": "cokelat & permen",
    "Snack & Cemilan": "camilan", "Snacks": "camilan", "Roti & Selai": "roti & selai", "Es Krim": "es krim",
    "Bumbu Dapur & Saus": "bumbu & saus dapur", "Minyak Goreng": "minyak goreng",
    "Beras & Sembako": "beras & sembako", "Mie Instan": "mie instan", "Ikan & Daging Kaleng": "makanan kaleng",
    "Madu": "madu", "Skincare & Kosmetik": "produk kecantikan", "Sabun Mandi": "sabun mandi",
    "Shampoo & Conditioner": "perawatan rambut", "Pasta Gigi & Sikat": "perawatan gigi",
    "Popok & Pembalut": "popok & pembalut", "Tisu & Pembersih": "tisu & pembersih",
    "Deterjen & Pencuci": "produk kebersihan", "Pengharum & Perawatan Rumah": "pengharum & perawatan rumah",
    "Peralatan & Rumah Tangga": "perlengkapan rumah tangga", "Obat-obatan": "produk kesehatan",
    "Vitamin & Suplemen": "vitamin & suplemen", "Minyak Gosok & Aromaterapi": "minyak gosok & aromaterapi",
    "Personal Care": "perawatan tubuh",
};

// Keyword fallback on the brand name when its products are mostly "General".
const BRAND_KEYWORD: [RegExp, string][] = [
    [/\bteh\b/i, "teh"], [/\bkopi\b|coffee|coffe|koffie|kofie/i, "kopi"], [/\bsusu\b|dancow|frisian|anlene|bendera/i, "susu"],
    [/beras|sembako/i, "beras & sembako"], [/sabun/i, "sabun mandi"], [/biskuit|wafer|oreo|biskuat/i, "biskuit & wafer"],
    [/popok|pembalut|charm|mamypoko|softex/i, "popok & pembalut"], [/minyak/i, "minyak goreng"],
    [/kosmetik|skincare|lipstick|bedak/i, "produk kecantikan"], [/aqua|mineral/i, "air mineral"],
];

const FRAMES_THEMED = [
    "{name}, merek {noun} dengan beragam pilihan berkualitas untuk kebutuhanmu.",
    "Temukan pilihan {noun} dari {name} yang sudah dipercaya banyak keluarga.",
    "{name} menghadirkan {noun} berkualitas untuk menemani keseharianmu.",
    "Beragam produk {noun} dari {name}, lengkap dan praktis.",
    "{name}, pilihan tepat untuk kebutuhan {noun} sehari-hari.",
    "Lengkapi kebutuhan {noun} bersama {name} yang terpercaya.",
];
const FRAMES_GENERIC = [
    "{name}, merek dengan beragam produk berkualitas untuk kebutuhan harianmu.",
    "Temukan beragam pilihan produk dari {name} untuk keluarga.",
    "{name} menghadirkan produk berkualitas yang menemani keseharianmu.",
    "{name}, merek terpercaya dengan pilihan produk yang lengkap.",
    "Lengkapi kebutuhan harianmu dengan beragam produk dari {name}.",
];

function fnv1a(s: string): number {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
}
function cleanBrandName(name: string): string {
    const s = name.replace(/\s*\([^)]*\)/g, "").replace(/\s{2,}/g, " ").trim();
    return s.length >= 2 ? s : name.trim();
}

// Pick a themed category (or null for generic) from the brand's product mix.
function dominantCategory(catCounts: Map<string, number>, total: number): string | null {
    const isGeneral = (c: string) => c === "General" || c === "(none)";
    const specifics = [...catCounts.entries()].filter(([c]) => !isGeneral(c)).sort((a, b) => b[1] - a[1]);
    if (specifics.length && specifics[0][1] >= 0.3 * total) return specifics[0][0];
    const overall = [...catCounts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (overall && !isGeneral(overall[0])) return overall[0];
    return null;
}

export function buildBrandDescription(id: string, name: string, cat: string | null): string {
    const subject = cleanBrandName(name);
    let noun = cat ? BRAND_NOUN[cat] : undefined;
    if (!noun) {
        for (const [re, n] of BRAND_KEYWORD) if (re.test(name)) { noun = n; break; }
    }
    const h = fnv1a(id);
    let out: string;
    if (noun) {
        out = FRAMES_THEMED[h % FRAMES_THEMED.length].replace(/\{noun\}/g, noun);
    } else {
        out = FRAMES_GENERIC[h % FRAMES_GENERIC.length];
    }
    out = out.replace(/\{name\}/g, subject).replace(/\s{2,}/g, " ").trim();
    return out.charAt(0).toUpperCase() + out.slice(1);
}

async function runDb(apply: boolean) {
    const prisma = new PrismaClient();
    try {
        const brands = await prisma.brand.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: {
                id: true, name: true, description: true,
                products: { select: { category: { select: { name: true } } } },
            },
            orderBy: { name: "asc" },
        });
        console.log(`Brands with a description (will be rewritten): ${brands.length}\n`);

        const changes: { id: string; name: string; newDesc: string }[] = [];
        let themed = 0, generic = 0;
        for (const b of brands) {
            const counts = new Map<string, number>();
            for (const p of b.products) {
                const c = p.category?.name ?? "(none)";
                counts.set(c, (counts.get(c) ?? 0) + 1);
            }
            const cat = dominantCategory(counts, b.products.length || 1);
            const newDesc = buildBrandDescription(b.id, b.name, cat);
            const hasNoun = cat ? !!BRAND_NOUN[cat] : BRAND_KEYWORD.some(([re]) => re.test(b.name));
            hasNoun ? themed++ : generic++;
            if (newDesc !== b.description) changes.push({ id: b.id, name: b.name, newDesc });
        }

        const previewPath = path.join(__dirname, "brand-descriptions-preview.tsv");
        fs.writeFileSync(previewPath, ["name\tnewDescription", ...changes.map((c) => `${c.name}\t${c.newDesc}`)].join("\n"), "utf8");
        const distinct = new Set(changes.map((c) => c.newDesc)).size;
        console.log(`Rows to update:        ${changes.length}`);
        console.log(`DISTINCT descriptions: ${distinct}`);
        console.log(`Themed: ${themed} | Generic: ${generic}`);
        console.log(`Preview: ${previewPath}`);

        if (!apply) { console.log("\nDRY-RUN only. To apply: --apply"); return; }

        const { Prisma } = await import("@prisma/client");
        console.log("\nAPPLYING...");
        for (const c of changes) {
            await prisma.$executeRaw`
                UPDATE mst_brands SET description = ${c.newDesc}, updated_by = ${SCRIPT_USER}, updated_at = now()
                WHERE id = ${c.id}::uuid`;
        }
        console.log(`✓ DONE. Updated ${changes.length}.`);
    } finally {
        await prisma.$disconnect();
    }
}

async function main() {
    if (process.argv.includes("--test")) {
        const samples: [string, string | null][] = [
            ["Aqua", "Air Mineral"], ["Abc Heinz", "Bumbu Dapur & Saus"], ["Anlene", "Susu Dewasa & Lansia"],
            ["Biskuat&Oreo", "Biskuit & Wafer"], ["Charm & Mamypoko", "Popok & Pembalut"],
            ["Artha Boga", null], ["Alfa (Produk Sikat&Spons)", null], ["Cakra Nusantara", "Teh"],
        ];
        for (const [n, c] of samples) console.log(`• ${n} [${c ?? "General"}]\n    ${buildBrandDescription(n, n, c)}`);
        return;
    }
    await runDb(process.argv.includes("--apply"));
}
main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
