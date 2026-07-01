import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

/**
 * Normalize product names (mst_products) for a cleaner, more searchable catalog.
 *
 *  - Title-cases names (was mostly lowercase).
 *  - Expands a CONSERVATIVE, high-confidence set of abbreviations only
 *    (sachet, body wash, karton, ...). Ambiguous codes (dc, bm, bf, ...) are
 *    left as-is (just cased) — we never guess.
 *  - Extracts an explicit single weight from the name (e.g. "135ml", "380gr")
 *    into the weight + weightUnit columns, AND tidies its display in the name
 *    ("135ml" -> "135 ml"). Weight stays visible in the name.
 *  - Multipack ("10x20ml") and bare numbers ("...250") are ambiguous -> weight
 *    left empty (per request), but display is still tidied.
 *  - Clears the bogus default weight (10 Gram) where no real weight is found.
 *
 * Modes:
 *   --test    run the normalizer on built-in sample names, print, exit (no DB)
 *   (default) DRY-RUN: read DB, write full before/after preview + stats (no writes)
 *   --apply   apply changes to the DB (run backup-products.ts first!)
 */

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

const SCRIPT_USER = "normalize-script";

// High-confidence, whole-word abbreviation expansions. Keys are lowercase,
// values already Title-Cased (title-casing is idempotent on them).
//
// SAFE = unambiguous words, expand anywhere in the name.
const ABBREV_SAFE: Record<string, string> = {
    ktn: "Karton",
    btl: "Botol",
    sct: "Sachet",
    rtg: "Renteng",
    ref: "Refill",
    reff: "Refill",
    shp: "Sampo",
    cond: "Conditioner",
    deo: "Deodorant",
    pds: "Pedas",
};
// POSITIONAL = short codes that can ALSO be a brand name (e.g. "FF UHT Milky"
// is a milk brand, not facial foam). Brand names lead, so we only expand these
// when they are NOT the first word.
const ABBREV_POSITIONAL: Record<string, string> = {
    ff: "Facial Foam",
    sp: "Spesial",
    ori: "Original",
};

// "bw"/"bwg" are CONTEXT-DEPENDENT and handled separately (NOT via the map):
// in a noodle/instant-food name they mean "Bawang" (onion) — e.g.
// "Indomie Ayam BW" = Ayam Bawang — but elsewhere "bw" means "Body Wash"
// (Lifebuoy/Dettol/...). "bwg" is only ever Bawang, so we expand it only under
// a food signal and leave it untouched otherwise (never guess).
const FOOD_SIGNAL_RE =
    /\b(indomie|supermie?|sarimie?|mie|mi|bihun(?:ku)?|sukses|seda+p|gaga|samyang|alhami|nissin|lemonilo|kwetiau|soun|misoa)\b/;

// Tokens to force UPPERCASE (brand acronyms / battery sizes).
const UPPER_SET = new Set(["abc", "uht", "aa", "aaa", "tv", "led", "usb", "qr"]);

// Tokens to keep lowercase (units + multiplication connector).
const KEEP_LOWER = new Set(["ml", "g", "kg", "liter", "x"]);
// Unit display forms, used to detect measurement context around "x".
const DISPLAY_UNITS = new Set(["ml", "g", "kg", "liter", "oz"]);

// Weight units: maps a found unit token -> { name display, DB weightUnit value }.
const UNIT_MAP: Record<string, { display: string; field: string }> = {
    ml: { display: "ml", field: "Milliliter" },
    g: { display: "g", field: "Gram" },
    gr: { display: "g", field: "Gram" },
    gram: { display: "g", field: "Gram" },
    kg: { display: "kg", field: "Kilogram" },
    kilogram: { display: "kg", field: "Kilogram" },
    l: { display: "liter", field: "Liter" },
    lt: { display: "liter", field: "Liter" },
    ltr: { display: "liter", field: "Liter" },
    liter: { display: "liter", field: "Liter" },
    oz: { display: "oz", field: "Ounce" },
};

const UNIT_ALT = "ml|kilogram|gram|gr|kg|ltr|lt|liter|oz|g|l";
// A single explicit weight, e.g. "135ml", "380 gr", "1,5 l".
const SINGLE_WEIGHT_RE = new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(${UNIT_ALT})\\b`, "i");
// Multipack, e.g. "10x20ml", "25mlx12", "6x2pcs".
const MULTIPACK_RE = new RegExp(`\\d+\\s*(?:${UNIT_ALT}|pcs)?\\s*[x×]\\s*\\d+`, "i");

// ─────────────────────────────────────────────────────────────────────────────
// Normalizer
// ─────────────────────────────────────────────────────────────────────────────

export interface NormResult {
    name: string;
    weight: number | null;
    weightUnit: string | null;
    flags: string[];
}

// Case a single token, ignoring unit/connector context (handled by the caller).
function titleCaseCore(tok: string): string {
    const lower = tok.toLowerCase();
    if (UPPER_SET.has(lower)) return lower.toUpperCase();
    // 2-3 letter all-consonant token = variant code (dc, bm, hf...) -> uppercase
    if (/^[bcdfghjklmnpqrstvwxyz]{2,3}$/.test(lower)) return lower.toUpperCase();
    // Capitalize first letter of each alphabetic run (handles a-b, a/b, a.b).
    return lower.replace(/[a-z][a-z'’.]*/g, (m) => m.charAt(0).toUpperCase() + m.slice(1));
}

export function normalizeName(raw: string, existingWeight?: number | null): NormResult {
    const flags: string[] = [];
    let s = (raw ?? "").trim().replace(/\s+/g, " ");

    if (s.length <= 2 || /^\d+$/.test(s)) flags.push("SHORT_OR_NUMERIC");

    const isMultipack = MULTIPACK_RE.test(s);

    // 1) Weight extraction (only when NOT multipack).
    let weight: number | null = null;
    let weightUnit: string | null = null;
    if (isMultipack) {
        flags.push("MULTIPACK");
    } else {
        const m = s.match(SINGLE_WEIGHT_RE);
        if (m) {
            const value = parseFloat(m[1].replace(",", "."));
            const unit = UNIT_MAP[m[2].toLowerCase()];
            if (Number.isFinite(value) && unit) {
                weight = value;
                weightUnit = unit.field;
            }
        } else if (/\s\d{2,4}$/.test(s)) {
            flags.push("BARE_NUMBER");
        }
    }

    // Preserve a real, non-default existing weight if we couldn't extract one.
    if (weight === null && existingWeight != null && ![0, 10].includes(existingWeight)) {
        weight = existingWeight;
        weightUnit = "Gram";
        flags.push("KEPT_EXISTING_WEIGHT");
    }

    // 2) Expand abbreviations (whole-word, case-insensitive) on a lowercased copy.
    let work = s.toLowerCase();
    // SAFE: expand anywhere (regex handles glued tokens like "shp&cond").
    for (const [abbr, full] of Object.entries(ABBREV_SAFE)) {
        work = work.replace(new RegExp(`\\b${abbr}\\b`, "gi"), full.toLowerCase());
    }
    // POSITIONAL: expand only when NOT the first word (brand names lead).
    // "bw"/"bwg" are resolved by context: Bawang in food names, else Body Wash.
    const isFood = FOOD_SIGNAL_RE.test(work);
    const wtoks = work.split(" ");
    for (let i = 1; i < wtoks.length; i++) {
        const tok = wtoks[i];
        if (tok === "bw" || tok === "bwg") {
            if (isFood) wtoks[i] = "bawang";
            else if (tok === "bw") wtoks[i] = "body wash";
            continue;
        }
        const full = ABBREV_POSITIONAL[tok];
        if (full) wtoks[i] = full.toLowerCase();
    }
    work = wtoks.join(" ");

    // 3) Tidy weight/number display: space between number and unit, unify units.
    //    The multipack "x" must be DIGIT-led so we never split words like "box".
    work = work
        // "10x20"->"10 x 20"; lookahead keeps the next digit so chained packs
        // ("5mlx2x12") all get spaced in one pass; "box" stays intact.
        .replace(/(\d+[a-wyz]*)\s*[x×]\s*(?=\d)/gi, "$1 x ")
        .replace(new RegExp(`(\\d)\\s*(${UNIT_ALT})\\b`, "gi"), (mm, n, u) => {
            const unit = UNIT_MAP[u.toLowerCase()];
            return `${n} ${unit ? unit.display : u}`;
        })
        .replace(/\s*&\s*/g, " & ") // space around ampersand
        .replace(/\s+/g, " ")
        .trim();

    // 4) Title-case token by token. Units stay lowercase only when they follow a
    //    number ("250 ml"); "x" stays lowercase only between two numbers.
    const toks = work.split(" ");
    const name = toks
        .map((t, i) => {
            const lower = t.toLowerCase();
            const prevTok = i > 0 ? toks[i - 1].toLowerCase() : "";
            const prevIsNum = /\d$/.test(prevTok);
            const prevIsMeasure = prevIsNum || DISPLAY_UNITS.has(prevTok);
            const nextIsNum = i < toks.length - 1 && /^\d/.test(toks[i + 1]);
            if (lower === "x") return prevIsMeasure && nextIsNum ? "x" : titleCaseCore(t);
            if (KEEP_LOWER.has(lower) && prevIsNum) return lower; // a real unit
            return titleCaseCore(t);
        })
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

    return { name, weight, weightUnit, flags };
}

// ─────────────────────────────────────────────────────────────────────────────
// Self-test
// ─────────────────────────────────────────────────────────────────────────────

const SAMPLES = [
    "abc kecap manis 135ml",
    "abc kecap manis 520 ml",
    "abc sambal asli 380gr",
    "abc gula aren 27g",
    "abc kecap 10x20ml",
    "abc kecap 25mlx12",
    "asepso bw hygienic 250ml",
    "indomie ayam bw",
    "supermi ayam bw",
    "bihunku ayam bwg",
    "biore ff ac 100g",
    "Ff Uht Milky Cok Ktn 115Ml",
    "ori bw sp",
    "huki btl std tapered 8oz",
    "aqua 220ml ktn",
    "bimoli sp btl 250,l",
    "bimoli klasik ref 1lt",
    "dove cond damage 12x10ml new",
    "dove cond hf 160ml new",
    "abc mocca rtg (10)",
    "ale-ale ktn",
    "adem sari 7g hg 24'",
    "alkaline aa 4+2p",
    "b&b kids shp&cond 200ml",
    "alfa sabut stainless/grenjeng",
    "ajinomoto 250",
    "komix jrk box 30",
    "kg malkist abon sc 10x27g",
    "pantene ad 5mlx2x12sc",
    "00",
    "Ah",
    "abc squash leci",
];

function runSelfTest() {
    console.log("SELF-TEST (no DB)\n" + "=".repeat(78));
    for (const s of SAMPLES) {
        const r = normalizeName(s, 10);
        const w = r.weight != null ? `${r.weight} ${r.weightUnit}` : "—";
        console.log(`  ${s.padEnd(34)} -> ${r.name.padEnd(36)} | w:${w.padEnd(14)} ${r.flags.join(",")}`);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// DB dry-run / apply
// ─────────────────────────────────────────────────────────────────────────────

async function runDb(apply: boolean) {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: { id: true, code: true, name: true, weight: true, weightUnit: true },
            orderBy: { name: "asc" },
        });
        console.log(`Fetched ${products.length} products\n`);

        type Change = {
            id: string;
            code: string | null;
            oldName: string;
            newName: string;
            oldWeight: string;
            newWeight: string;
            weight: number | null;
            weightUnit: string | null;
            flags: string[];
        };
        const changes: Change[] = [];
        let nameChanged = 0;
        let weightSet = 0;
        let weightCleared = 0;
        const flagCounts = new Map<string, number>();

        for (const p of products) {
            const r = normalizeName(p.name, p.weight);
            const oldW = p.weight != null ? `${p.weight} ${p.weightUnit ?? ""}`.trim() : "—";
            const newW = r.weight != null ? `${r.weight} ${r.weightUnit}` : "—";
            const nChanged = r.name !== p.name;
            const wChanged = r.weight !== p.weight || (r.weightUnit ?? null) !== (p.weightUnit ?? null);
            if (nChanged) nameChanged++;
            if (r.weight != null && p.weight == null) weightSet++;
            if (r.weight == null && p.weight != null) weightCleared++;
            for (const f of r.flags) flagCounts.set(f, (flagCounts.get(f) ?? 0) + 1);
            if (nChanged || wChanged) {
                changes.push({
                    id: p.id,
                    code: p.code,
                    oldName: p.name,
                    newName: r.name,
                    oldWeight: oldW,
                    newWeight: newW,
                    weight: r.weight,
                    weightUnit: r.weightUnit,
                    flags: r.flags,
                });
            }
        }

        // Write full preview TSV
        const previewPath = path.join(__dirname, "normalize-preview.tsv");
        const lines = ["code\toldName\tnewName\toldWeight\tnewWeight\tflags"];
        for (const c of changes) {
            lines.push(
                [c.code ?? "", c.oldName, c.newName, c.oldWeight, c.newWeight, c.flags.join(",")].join("\t"),
            );
        }
        fs.writeFileSync(previewPath, lines.join("\n"), "utf8");

        console.log("─".repeat(78));
        console.log("SUMMARY");
        console.log("─".repeat(78));
        console.log(`  Rows changed:        ${changes.length} / ${products.length}`);
        console.log(`  Names changed:       ${nameChanged}`);
        console.log(`  Weight set (from name): ${weightSet}`);
        console.log(`  Weight cleared (default removed): ${weightCleared}`);
        console.log(`  Flags:`);
        for (const [f, c] of [...flagCounts.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`    ${f}: ${c}`);
        }
        console.log(`\n  Full preview written: ${previewPath}`);

        if (!apply) {
            console.log("\nDRY-RUN only — no changes applied.");
            console.log("To apply: 1) npx ts-node scripts/backup-products.ts");
            console.log("          2) npx ts-node scripts/normalize-products.ts --apply");
            return;
        }

        // APPLY — batched, parameterized raw UPDATE (safe against injection).
        const { Prisma } = await import("@prisma/client");
        console.log("\nAPPLYING...");
        const BATCH = 500;
        let done = 0;
        for (let i = 0; i < changes.length; i += BATCH) {
            const chunk = changes.slice(i, i + BATCH);
            const values = Prisma.join(
                chunk.map(
                    (c) =>
                        Prisma.sql`(${c.id}::uuid, ${c.newName}::text, ${c.weight}::double precision, ${c.weightUnit}::text)`,
                ),
            );
            await prisma.$executeRaw`
                UPDATE mst_products AS p
                SET name = v.name,
                    weight = v.weight,
                    weight_unit = v.wu,
                    updated_by = ${SCRIPT_USER},
                    updated_at = now()
                FROM (VALUES ${values}) AS v(id, name, weight, wu)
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
    if (process.argv.includes("--test")) {
        runSelfTest();
        return;
    }
    await runDb(process.argv.includes("--apply"));
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
