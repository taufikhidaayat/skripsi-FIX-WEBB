import * as fs from "fs";
import * as path from "path";

// Analyze the products-dump.tsv to find naming patterns:
//  - token frequency (esp. short tokens = likely abbreviations)
//  - how many names contain an explicit weight (ml/g/gr/kg/l)
//  - how many contain multipack notation (NxM)
function main() {
    const tsv = fs.readFileSync(path.join(__dirname, "products-dump.tsv"), "utf8");
    const rows = tsv.split("\n").slice(1).filter(Boolean);
    const names = rows.map((r) => r.split("\t")[1] ?? "");

    const tokenFreq = new Map<string, number>();
    for (const name of names) {
        // lower-case, split on whitespace; keep tokens as-is otherwise
        for (const raw of name.toLowerCase().split(/\s+/)) {
            const tok = raw.trim();
            if (!tok) continue;
            tokenFreq.set(tok, (tokenFreq.get(tok) ?? 0) + 1);
        }
    }

    // Short tokens (<=4 chars) that are NOT pure numbers and NOT a weight unit:
    // these are the abbreviation candidates.
    const weightUnits = new Set(["ml", "g", "gr", "gram", "kg", "l", "ltr", "liter", "lt"]);
    const shortTokens = [...tokenFreq.entries()]
        .filter(([t]) => t.length <= 4 && !/^\d+([.,]\d+)?$/.test(t) && !weightUnits.has(t))
        .filter(([t]) => /[a-z]/.test(t)) // must contain a letter
        .sort((a, b) => b[1] - a[1]);

    console.log("=== TOP 120 SHORT TOKENS (abbreviation candidates, <=4 chars) ===");
    shortTokens.slice(0, 120).forEach(([t, c]) => console.log(`  ${String(c).padStart(5)}  ${t}`));

    // Weight pattern analysis
    let withWeight = 0;
    let withMultipack = 0;
    let bareNumberOnly = 0;
    const weightUnitCount = new Map<string, number>();
    const singleWeightRe = /(\d+(?:[.,]\d+)?)\s*(ml|gr|gram|kg|liter|ltr|lt|l|g)\b/i;
    const multipackRe = /\d+\s*x\s*\d+/i;
    for (const name of names) {
        const hasMulti = multipackRe.test(name);
        const m = name.match(singleWeightRe);
        if (hasMulti) withMultipack++;
        if (m) {
            withWeight++;
            const unit = m[2].toLowerCase();
            weightUnitCount.set(unit, (weightUnitCount.get(unit) ?? 0) + 1);
        }
        // bare trailing number with no unit, e.g. "abc jus jambu 250"
        if (!m && /\s\d{2,4}$/.test(name)) bareNumberOnly++;
    }

    console.log(`\n=== WEIGHT PATTERNS (of ${names.length} names) ===`);
    console.log(`  Has single weight (e.g. 200ml, 155g): ${withWeight}`);
    console.log(`  Contains multipack (NxM):            ${withMultipack}`);
    console.log(`  Bare trailing number, no unit:        ${bareNumberOnly}`);
    console.log(`  Weight unit tokens found:`);
    for (const [u, c] of [...weightUnitCount.entries()].sort((a, b) => b[1] - a[1])) {
        console.log(`    ${u}: ${c}`);
    }

    // Casing analysis
    let allLower = 0, titleish = 0, allUpper = 0, mixed = 0;
    for (const name of names) {
        if (name === name.toLowerCase()) allLower++;
        else if (name === name.toUpperCase()) allUpper++;
        else {
            const words = name.split(/\s+/).filter(Boolean);
            const allTitle = words.every((w) => /^[^a-z]*[A-Z]?[a-z'.()0-9/-]*$/.test(w) || /^[A-Z]/.test(w));
            if (allTitle) titleish++;
            else mixed++;
        }
    }
    console.log(`\n=== CASING (of ${names.length}) ===`);
    console.log(`  all lowercase: ${allLower}`);
    console.log(`  Title-ish:     ${titleish}`);
    console.log(`  ALL UPPER:     ${allUpper}`);
    console.log(`  mixed/other:   ${mixed}`);
}

main();
