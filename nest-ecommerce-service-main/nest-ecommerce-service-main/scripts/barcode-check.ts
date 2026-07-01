import { PrismaClient } from "@prisma/client";

/** Read-only: analisa format barcode (panjang + validitas EAN-13/UPC-A check digit). */

const normName = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const normCode = (code: string | null, id: string) => {
    if (!code) return "NULL:" + id;
    const c = code.trim();
    if (/^\d+$/.test(c)) return "BC:" + String(BigInt(c));
    return "RAW:" + c.toLowerCase();
};

// Validasi EAN-13 (13 digit). Pos ganjil ×1, genap ×3 (1-indexed), digit ke-13 = check.
function validEAN13(code: string): boolean {
    if (!/^\d{13}$/.test(code)) return false;
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(code[i]) * (i % 2 === 0 ? 1 : 3);
    return (10 - (sum % 10)) % 10 === Number(code[12]);
}
// Validasi UPC-A (12 digit). Pos ganjil ×3, genap ×1.
function validUPCA(code: string): boolean {
    if (!/^\d{12}$/.test(code)) return false;
    let sum = 0;
    for (let i = 0; i < 11; i++) sum += Number(code[i]) * (i % 2 === 0 ? 3 : 1);
    return (10 - (sum % 10)) % 10 === Number(code[11]);
}
// "valid sebagai barcode scan" = valid EAN-13 apa adanya, ATAU valid UPC-A (yg discan biasanya jadi EAN-13 dgn 0 di depan), ATAU jadi EAN-13 valid setelah di-pad 0 ke 13.
function scanStatus(raw: string): string {
    const c = raw.trim();
    if (!/^\d+$/.test(c)) return "non-numerik";
    if (validEAN13(c)) return "EAN13-valid";
    if (validUPCA(c)) return "UPCA-valid";
    const pad13 = c.padStart(13, "0");
    if (validEAN13(pad13)) return "EAN13-valid(pad0)";
    const pad12 = c.padStart(12, "0");
    if (validUPCA(pad12)) return "UPCA-valid(pad0)";
    return `INVALID(len${c.length})`;
}

async function main() {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({ select: { id: true, name: true, code: true, price: true } });

        // Distribusi panjang & status semua kode
        const lenDist = new Map<number, number>();
        const statDist = new Map<string, number>();
        for (const p of products) {
            const c = (p.code ?? "").trim();
            lenDist.set(c.length, (lenDist.get(c.length) ?? 0) + 1);
            const s = c ? scanStatus(c) : "kosong";
            const key = s.replace(/\(len\d+\)/, "(len?)");
            statDist.set(key, (statDist.get(key) ?? 0) + 1);
        }
        console.log("Panjang kode (jumlah produk):");
        for (const [l, n] of [...lenDist.entries()].sort((a, b) => a[0] - b[0])) console.log(`  ${l} digit : ${n}`);
        console.log("\nStatus scan semua kode:");
        for (const [s, n] of [...statDist.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(5)}  ${s}`);

        // Pasangan duplikat persis: bandingkan status kedua barcode
        const sets = new Map<string, typeof products>();
        for (const p of products) {
            const k = normName(p.name) + "||" + normCode(p.code, p.id);
            (sets.get(k) ?? sets.set(k, []).get(k)!).push(p);
        }
        const dup = [...sets.values()].filter((g) => g.length > 1);
        console.log(`\n── Pasangan duplikat persis: ${dup.length} set ──`);
        let bothSame = 0, oneBetter = 0;
        for (const g of dup) {
            const stats = g.map((p) => scanStatus((p.code ?? "").trim()));
            const uniq = new Set(stats);
            if (uniq.size === 1) bothSame++;
            else oneBetter++;
        }
        console.log(`  Kedua barcode status SAMA : ${bothSame}`);
        console.log(`  Status BEDA (satu lbh valid): ${oneBetter}`);
        console.log("\nContoh pasangan (kode | status | harga):");
        for (const g of dup.slice(0, 12)) {
            console.log(`  "${g[0].name}"`);
            for (const p of g) console.log(`     ${(p.code ?? "-").padEnd(15)} ${scanStatus((p.code ?? "").trim()).padEnd(20)} Rp${p.price}`);
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
