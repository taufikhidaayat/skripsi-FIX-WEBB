import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

/**
 * Replace the generic, identical product descriptions with short, attractive,
 * VARIED Indonesian descriptions that fit each product (by category, with
 * keyword fallback for "General"). Products whose description is empty/null are
 * left untouched (per request). Deterministic per product id -> idempotent.
 *
 *   --test    print samples (no DB)
 *   (default) DRY-RUN: write preview + stats (no writes)
 *   --apply   apply to DB (only rows that already have a description)
 */

const SCRIPT_USER = "desc-script";

// ── Sentence frames by tone. {name} {subj} {adj} {use} get filled in. ────────
// Note: {adj} only ever appears as "{subj} {adj}" or "{name} yang {adj}" so any
// positive adjective fits — no hardcoded adjective that could collide/duplicate.
const FRAMES_FOOD = [
    "Nikmati {name}, {subj} {adj} yang pas untuk {use}.",
    "Rasakan kelezatan {name}, {subj} {adj} kesukaan keluarga.",
    "{name}, pilihan {subj} {adj} untuk {use}.",
    "{name}, {subj} {adj} yang pas dinikmati kapan saja.",
    "{name} hadir sebagai {subj} {adj} untuk {use}.",
];
const FRAMES_KITCHEN = [
    "{name}, {subj} {adj} untuk {use}.",
    "{name} jadi andalan dapur untuk {use}.",
    "Lengkapi dapurmu dengan {name} yang {adj}.",
    "{name}, {subj} {adj} yang bisa diandalkan.",
];
const FRAMES_CARE = [
    "{name}, {subj} {adj} untuk {use} setiap hari.",
    "Rawat dirimu dengan {name} yang {adj}.",
    "{name} hadir {adj}, pilihan tepat untuk {use}.",
    "Percayakan {use} pada {name} yang {adj}.",
    "{name}, {subj} {adj} yang bikin kamu makin percaya diri.",
];
const FRAMES_CLEAN = [
    "{name}, {subj} {adj} untuk {use}.",
    "Jaga kebersihan rumah dengan {name} yang {adj}.",
    "{name} bekerja maksimal, andalan untuk {use}.",
    "Bersihkan lebih maksimal bersama {name} yang {adj}.",
    "{name}, {subj} {adj} yang bisa diandalkan.",
];
const FRAMES_HEALTH = [
    "{name}, {subj} praktis untuk melengkapi kebutuhan harianmu.",
    "Sedia {name} di rumah sebagai {subj} andalan keluarga.",
    "{name} praktis dan mudah dibawa ke mana saja.",
    "{name}, {subj} pilihan untuk keluarga.",
];
const FRAMES_GENERIC = [
    "{name}, {subj} {adj} untuk kebutuhan harianmu.",
    "{name} jadi pilihan tepat yang {adj} dan bisa diandalkan.",
    "Lengkapi kebutuhanmu dengan {name} yang {adj}.",
    "{name}, {subj} {adj} dengan kualitas terjaga.",
    "Dapatkan {name}, {subj} {adj} untuk sehari-hari.",
    "{name} hadir praktis untuk melengkapi kebutuhanmu.",
    "{name}, pilihan {adj} yang pas untuk kebutuhanmu.",
    "Sedia {name} di rumah, {subj} {adj} untuk keluarga.",
];

type Tone = "food" | "kitchen" | "care" | "clean" | "health" | "generic";
const FRAMES: Record<Tone, string[]> = {
    food: FRAMES_FOOD,
    kitchen: FRAMES_KITCHEN,
    care: FRAMES_CARE,
    clean: FRAMES_CLEAN,
    health: FRAMES_HEALTH,
    generic: FRAMES_GENERIC,
};

interface Domain {
    subj: string;
    adj: string[];
    use: string;
    tone: Tone;
    // Optional domain-specific templates (already complete, may use {name}).
    special?: string[];
}

const FOOD_ADJ = ["nikmat", "lezat", "enak", "berkualitas"];

const DOMAINS: Record<string, Domain> = {
    coffee: { subj: "kopi", adj: ["nikmat", "khas", "mantap", "kaya rasa"], use: "menemani aktivitasmu", tone: "food",
        special: ["{name}, secangkir kopi nikmat dengan aroma yang menggugah."] },
    tea: { subj: "teh", adj: ["harum", "segar", "khas"], use: "waktu santaimu", tone: "food",
        special: ["{name}, teh harum yang menyegarkan, pas dinikmati hangat atau dingin."] },
    milk: { subj: "susu", adj: ["bergizi", "lezat", "kaya nutrisi"], use: "menjaga stamina keluarga", tone: "food" },
    milk_baby: { subj: "susu", adj: ["bergizi", "lembut"], use: "mendukung keseharian si kecil", tone: "food" },
    dairy: { subj: "olahan susu", adj: ["gurih", "lezat", "creamy"], use: "melengkapi menu harianmu", tone: "food" },
    powder_drink: { subj: "minuman serbuk", adj: ["segar", "nikmat", "praktis"], use: "pelepas dahaga", tone: "food" },
    soft_drink: { subj: "minuman", adj: ["segar", "menyegarkan"], use: "melepas dahaga", tone: "food" },
    water: { subj: "air mineral", adj: ["segar", "jernih"], use: "menjaga tubuh tetap terhidrasi", tone: "food" },
    cereal: { subj: "sereal", adj: ["bergizi", "praktis", "lezat"], use: "sarapan praktis", tone: "food" },
    biscuit: { subj: "biskuit", adj: FOOD_ADJ, use: "teman ngemilmu", tone: "food",
        special: ["{name}, biskuit renyah yang gurih di setiap gigitan."] },
    candy: { subj: "manisan", adj: ["manis", "legit", "nikmat"], use: "memanjakan lidah", tone: "food" },
    snack: { subj: "camilan", adj: FOOD_ADJ, use: "menemani waktu santai", tone: "food",
        special: ["{name}, camilan renyah yang bikin nagih."] },
    bread: { subj: "roti", adj: ["lembut", "empuk", "lezat"], use: "sarapan atau ngemil", tone: "food" },
    icecream: { subj: "es krim", adj: ["lembut", "manis", "segar"], use: "pelepas dahaga di hari panas", tone: "food" },
    seasoning: { subj: "bumbu", adj: ["sedap", "praktis", "mantap"], use: "membuat masakan lebih lezat", tone: "kitchen",
        special: ["{name}, bumbu sedap untuk masakan yang lebih nikmat."] },
    oil: { subj: "minyak goreng", adj: ["berkualitas", "jernih"], use: "menggoreng lebih nikmat", tone: "kitchen" },
    staple: { subj: "kebutuhan pokok", adj: ["berkualitas", "pilihan"], use: "stok dapur", tone: "kitchen" },
    noodle: { subj: "mie instan", adj: ["lezat", "praktis", "gurih"], use: "santapan cepat saji", tone: "food" },
    canned: { subj: "makanan kaleng", adj: ["praktis", "lezat"], use: "lauk praktis sehari-hari", tone: "kitchen" },
    honey: { subj: "madu", adj: ["murni", "alami", "berkualitas"], use: "menjaga kebugaran", tone: "food" },
    skincare: { subj: "produk perawatan", adj: ["lembut", "berkualitas"], use: "merawat kulitmu", tone: "care" },
    bathsoap: { subj: "sabun mandi", adj: ["lembut", "wangi", "menyegarkan"], use: "mandi lebih segar", tone: "care" },
    haircare: { subj: "perawatan rambut", adj: ["lembut", "menutrisi"], use: "rambut sehat dan berkilau", tone: "care" },
    dental: { subj: "perawatan gigi", adj: ["menyegarkan", "berkualitas"], use: "menjaga gigi tetap sehat", tone: "care" },
    diaper: { subj: "produk perawatan", adj: ["lembut", "nyaman", "menyerap"], use: "kenyamanan sepanjang hari", tone: "care" },
    tissue: { subj: "tisu", adj: ["lembut", "praktis"], use: "menjaga kebersihan", tone: "clean" },
    detergent: { subj: "pembersih", adj: ["ampuh", "wangi"], use: "kebersihan maksimal", tone: "clean" },
    homefresh: { subj: "pewangi", adj: ["wangi", "tahan lama"], use: "rumah segar sepanjang hari", tone: "clean" },
    household: { subj: "perlengkapan rumah", adj: ["praktis", "berkualitas"], use: "kebutuhan rumah tangga", tone: "generic" },
    medicine: { subj: "produk kesehatan", adj: [], use: "", tone: "health" },
    vitamin: { subj: "suplemen", adj: [], use: "", tone: "health" },
    balm: { subj: "minyak gosok", adj: ["hangat", "menenangkan"], use: "menghangatkan tubuh", tone: "health",
        special: ["{name}, hangatnya pas untuk menemani istirahatmu."] },
    generic: { subj: "produk", adj: ["berkualitas", "praktis", "terpercaya"], use: "kebutuhan harianmu", tone: "generic" },
};

const CATEGORY_TO_DOMAIN: Record<string, string> = {
    "Kopi": "coffee",
    "Teh": "tea",
    "Susu Cair & Bubuk": "milk",
    "Susu Dewasa & Lansia": "milk",
    "Susu Bayi & Formula": "milk_baby",
    "Keju & Olahan Susu": "dairy",
    "Yogurt": "dairy",
    "Mentega & Margarin": "dairy",
    "Minuman Serbuk & Sirup": "powder_drink",
    "Minuman Ringan & Isotonik": "soft_drink",
    "Air Mineral": "water",
    "Sereal & Sarapan": "cereal",
    "Biskuit & Wafer": "biscuit",
    "Coklat & Permen": "candy",
    "Snack & Cemilan": "snack",
    "Snacks": "snack",
    "Roti & Selai": "bread",
    "Es Krim": "icecream",
    "Bumbu Dapur & Saus": "seasoning",
    "Minyak Goreng": "oil",
    "Beras & Sembako": "staple",
    "Mie Instan": "noodle",
    "Ikan & Daging Kaleng": "canned",
    "Madu": "honey",
    "Skincare & Kosmetik": "skincare",
    "Sabun Mandi": "bathsoap",
    "Shampoo & Conditioner": "haircare",
    "Pasta Gigi & Sikat": "dental",
    "Popok & Pembalut": "diaper",
    "Tisu & Pembersih": "tissue",
    "Deterjen & Pencuci": "detergent",
    "Pengharum & Perawatan Rumah": "homefresh",
    "Peralatan & Rumah Tangga": "household",
    "Obat-obatan": "medicine",
    "Vitamin & Suplemen": "vitamin",
    "Minyak Gosok & Aromaterapi": "balm",
    "Personal Care": "skincare",
};

// Keyword routing for "General"/uncategorized, by whole-word match on the name.
const KEYWORD_RULES: [RegExp, string][] = [
    [/\bkopi\b|kapal api|nescafe|good ?day|torabika/i, "coffee"],
    [/\bteh\b|sariwangi|sosro|teabag/i, "tea"],
    [/\bsusu\b|dancow|frisian|bear brand|hilo|milk|ultra ?milk|indomilk/i, "milk"],
    [/sabun mandi|lifebuoy|nuvo|\bgiv\b|\blux\b|dettol|shinzui|biore/i, "bathsoap"],
    [/shampo|sampo|conditioner|sunsilk|\bclear\b|pantene|rejoice|\bdove\b|emeron/i, "haircare"],
    [/pasta gigi|odol|pepsodent|formula gigi|ciptadent|close ?up|sensodyne/i, "dental"],
    [/kecap|\bsaos\b|\bsaus\b|sambal|\bbumbu\b|masako|royco|\bsasa\b|ajinomoto|penyedap|kaldu/i, "seasoning"],
    [/minyak goreng|bimoli|sania|fortune|filma|sunco|tropical/i, "oil"],
    [/\bmie\b|indomie|mie ?sedaap|sarimi|supermi|pop ?mie/i, "noodle"],
    [/biskuit|wafer|malkist|\broma\b|nabati|biscuit/i, "biscuit"],
    [/coklat|cokelat|permen|candy|silverqueen|delfi|chocolate|beng ?beng/i, "candy"],
    [/keripik|kerupuk|krupuk|chiki|chitato|taro|makaroni|basreng|snack|cemilan|bakpia|\bkacang\b|dodol|\bpia\b|stik|jagung bakar/i, "snack"],
    [/\broti\b|selai|sari ?roti/i, "bread"],
    [/es krim|ice ?cream|walls|aice|campina/i, "icecream"],
    [/deterjen|rinso|attack|so ?klin|\bdaia\b|molto|pewangi|pembersih|wipol|harpic|sunlight|mama ?lemon/i, "detergent"],
    [/popok|pampers|mamy ?poko|sweety|pembalut|softex|\bcharm\b|laurier|lifree|merries|goon/i, "diaper"],
    [/\btisu\b|tissue|paseo|tessa|\bnice\b/i, "tissue"],
    [/madu/i, "honey"],
    [/air mineral|\baqua\b|le ?minerale|\bcleo\b/i, "water"],
    [/vitamin|suplemen|imboost|enervon|redoxon|\bcdr\b/i, "vitamin"],
    [/\bobat\b|paracetamol|bodrex|panadol|mixagrip|antangin|tolak ?angin|komix|promag|sakatonik|entrostop|oskadon/i, "medicine"],
    [/minyak kayu putih|minyak telon|minyak gosok|freshcare|fresh ?care|geliga|balsem|balsam/i, "balm"],
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function fnv1a(s: string): number {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}
function pick<T>(arr: T[], h: number, salt: number): T {
    return arr[(h + salt) % arr.length];
}

// Strip trailing size/weight/multipack/parenthetical so the name reads as a
// noun phrase inside a sentence ("Nabati Pink 145 g" -> "Nabati Pink").
function cleanSubject(name: string): string {
    let s = name.trim();
    s = s.replace(/\s*[\{\(\[][^\}\)\]]*[\}\)\]]\s*$/g, ""); // trailing (...) {..} [..]
    // trailing "<num> x <num> ... <unit>" or "<num> <unit>" or bare number
    s = s.replace(/\s+\d+(?:[.,]\d+)?\s*(?:x\s*\d+(?:[.,]\d+)?\s*)*(?:ml|g|kg|liter|oz)?\s*$/gi, "");
    s = s.replace(/\s+\d{1,4}\s*$/g, ""); // leftover bare number
    s = s.replace(/\s{2,}/g, " ").trim();
    return s.length >= 3 ? s : name.trim();
}

// Obvious non-consumable objects that are NEVER food/care — used to override a
// wrong category (some items are miscategorized in the source data, e.g. a
// sandal filed under "Susu"). Only unambiguous words (no "gelas" -> Teh Gelas).
const NON_CONSUMABLE = /\bsandal\b|sepatu|kresek|\bember\b|gayung|\bsapu\b|payung|gembok|bohlam|\bkorek\b|baterai|battery|\bpaku\b|gerabah|\bpel\b/i;

function routeDomain(category: string | null, name: string): string {
    if (NON_CONSUMABLE.test(name)) return "household";
    if (category && CATEGORY_TO_DOMAIN[category]) return CATEGORY_TO_DOMAIN[category];
    for (const [re, dom] of KEYWORD_RULES) if (re.test(name)) return dom;
    return "generic";
}

export function buildDescription(id: string, name: string, category: string | null): string {
    const domKey = routeDomain(category, name);
    const dom = DOMAINS[domKey] ?? DOMAINS.generic;
    const subject = cleanSubject(name);
    const h = fnv1a(id);

    const pool = [...(dom.special ?? []), ...FRAMES[dom.tone]];
    let tpl = pick(pool, h, 7);
    const adj = dom.adj.length ? pick(dom.adj, h, 13) : "";
    let out = tpl
        .replace(/\{name\}/g, subject)
        .replace(/\{subj\}/g, dom.subj)
        .replace(/\{adj\}/g, adj)
        .replace(/\{use\}/g, dom.use)
        .replace(/\s{2,}/g, " ")
        .replace(/\s+\./g, ".")
        .trim();
    // Capitalize first letter.
    return out.charAt(0).toUpperCase() + out.slice(1);
}

// ── Self-test ────────────────────────────────────────────────────────────────
const SAMPLES: [string, string | null][] = [
    ["Kopiko White Mocca", "Kopi"],
    ["Nabati Pink 145 g", "Snack & Cemilan"],
    ["SK Lantai Kuning Botol 900 ml", "Deterjen & Pencuci"],
    ["Hilo Pisang Ijo", "General"],
    ["Kecap Sedaap Sachet (12 x 17 Ml)", "Bumbu Dapur & Saus"],
    ["Pepsodent White 190 g", "Pasta Gigi & Sikat"],
    ["Indomie Goreng", "Mie Instan"],
    ["Dove Body Wash 250 ml", "Sabun Mandi"],
    ["Antangin JRG Sachet", "General"],
    ["Aqua Botol 600 ml", "Air Mineral"],
    ["Silverqueen Coklat 65 g", "Coklat & Permen"],
    ["Pampers Popok M 20", "Popok & Pembalut"],
    ["Kresek Besar Kuning", "Peralatan & Rumah Tangga"],
    ["Mixagrip", "General"],
];
function runSelfTest() {
    console.log("SELF-TEST (no DB)\n" + "=".repeat(80));
    for (const [name, cat] of SAMPLES) {
        const d = buildDescription(name /*as fake id*/, name, cat);
        console.log(`• ${name}  [${cat}]\n    ${d}`);
    }
}

// ── DB dry-run / apply ───────────────────────────────────────────────────────
async function runDb(apply: boolean) {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            where: { AND: [{ description: { not: null } }, { description: { not: "" } }] },
            select: { id: true, name: true, description: true, category: { select: { name: true } } },
            orderBy: { name: "asc" },
        });
        console.log(`Products with a description (will be rewritten): ${products.length}\n`);

        const changes: { id: string; name: string; oldDesc: string; newDesc: string }[] = [];
        const domCount = new Map<string, number>();
        for (const p of products) {
            const newDesc = buildDescription(p.id, p.name, p.category?.name ?? null);
            const dom = routeDomain(p.category?.name ?? null, p.name);
            domCount.set(dom, (domCount.get(dom) ?? 0) + 1);
            if (newDesc !== p.description) {
                changes.push({ id: p.id, name: p.name, oldDesc: p.description ?? "", newDesc });
            }
        }

        const previewPath = path.join(__dirname, "descriptions-preview.tsv");
        const lines = ["name\tnewDescription"];
        for (const c of changes) lines.push(`${c.name}\t${c.newDesc}`);
        fs.writeFileSync(previewPath, lines.join("\n"), "utf8");

        const distinct = new Set(changes.map((c) => c.newDesc)).size;
        console.log("─".repeat(80));
        console.log(`Rows to update:        ${changes.length}`);
        console.log(`DISTINCT descriptions: ${distinct}`);
        console.log(`Domains routed:`);
        for (const [d, n] of [...domCount.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`  ${String(n).padStart(5)}  ${d}`);
        }
        console.log(`\nPreview: ${previewPath}`);

        if (!apply) {
            console.log("\nDRY-RUN only. To apply: npx ts-node scripts/fill-descriptions.ts --apply");
            return;
        }

        const { Prisma } = await import("@prisma/client");
        console.log("\nAPPLYING...");
        const BATCH = 500;
        let done = 0;
        for (let i = 0; i < changes.length; i += BATCH) {
            const chunk = changes.slice(i, i + BATCH);
            const values = Prisma.join(
                chunk.map((c) => Prisma.sql`(${c.id}::uuid, ${c.newDesc}::text)`),
            );
            await prisma.$executeRaw`
                UPDATE mst_products AS p
                SET description = v.descr, updated_by = ${SCRIPT_USER}, updated_at = now()
                FROM (VALUES ${values}) AS v(id, descr)
                WHERE p.id = v.id`;
            done += chunk.length;
            console.log(`  Updated ${done}/${changes.length}`);
        }
        console.log("\n✓ DONE.");
    } finally {
        await prisma.$disconnect();
    }
}

async function main() {
    if (process.argv.includes("--test")) return runSelfTest();
    await runDb(process.argv.includes("--apply"));
}
main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
