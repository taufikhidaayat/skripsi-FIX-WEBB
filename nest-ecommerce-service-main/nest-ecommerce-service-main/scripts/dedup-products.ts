import { PrismaClient } from "@prisma/client";

/**
 * Hapus produk DUPLIKAT PERSIS supaya pelanggan tidak bingung memilih.
 *
 * Definisi duplikat (KETAT): nama sama persis (trim+rapatkan spasi+huruf kecil)
 * DAN barcode sama setelah angka 0 di depan diabaikan (mis. 089686400038 ==
 * 89686400038 — barcode yang sama dimasukkan 2x). Ini OTOMATIS mengecualikan:
 *   - varian beda nama (Sarimi Bawang vs Sarimi Rendang),
 *   - "tingkat harga" beda kode (Roti Harum Sari h6..h15),
 *   - nama sama tapi barcode beda (varian/ambigu) → dilaporkan utk cek manual.
 *
 * KEEPER per set = harga TERMAHAL (anggap terbaru). Tie-break: ada referensi, lalu
 * createdAt terbaru. Yang lain dihapus — KECUALI yg punya orderItem/cartItem/rating
 * (FK Restrict, lindungi riwayat) → dilaporkan "BLOCKED".
 *
 *   (default) DRY-RUN : tampilkan rencana, tidak menghapus
 *   --apply           : hapus (productView/wishlist ikut via cascade)
 */

const normName = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
// barcode numerik → buang angka 0 depan; non-numerik/null → token unik (tak digabung).
const normCode = (code: string | null, id: string) => {
    if (!code) return "NULL:" + id;
    const c = code.trim();
    if (/^\d+$/.test(c)) return "BC:" + String(BigInt(c));
    return "RAW:" + c.toLowerCase();
};

// Validitas barcode → utk MEMILIH keeper yg barcode-nya scannable (bukan yg 0-nya kebuang).
function validEAN13(c: string) {
    if (!/^\d{13}$/.test(c)) return false;
    let s = 0; for (let i = 0; i < 12; i++) s += Number(c[i]) * (i % 2 === 0 ? 1 : 3);
    return (10 - (s % 10)) % 10 === Number(c[12]);
}
function validUPCA(c: string) {
    if (!/^\d{12}$/.test(c)) return false;
    let s = 0; for (let i = 0; i < 11; i++) s += Number(c[i]) * (i % 2 === 0 ? 3 : 1);
    return (10 - (s % 10)) % 10 === Number(c[11]);
}
// Skor lebih tinggi = barcode lebih "benar/scannable". EAN-13 utuh > UPC-A 12-digit
// (ada 0 depan) > versi yg butuh di-pad (0-nya kebuang) > lainnya.
function barcodeScore(code: string | null): number {
    const c = (code ?? "").trim();
    if (!/^\d+$/.test(c)) return 0;
    if (validEAN13(c)) return 4;
    if (validUPCA(c)) return 3;
    if (validEAN13(c.padStart(13, "0"))) return 2;
    if (validUPCA(c.padStart(12, "0"))) return 1;
    return 0;
}

async function main() {
    const apply = process.argv.includes("--apply");
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: {
                id: true, name: true, code: true, price: true, stock: true, createdAt: true,
                _count: { select: { orderItems: true, cartItems: true, productRating: true } },
            },
        });
        type P = (typeof products)[number];
        const refs = (p: P) => p._count.orderItems + p._count.cartItems + p._count.productRating;

        // (a) set duplikat KETAT: nama + barcode(tanpa 0 depan) sama
        const strict = new Map<string, P[]>();
        for (const p of products) {
            const k = normName(p.name) + " ||BC|| " + normCode(p.code, p.id);
            (strict.get(k) ?? strict.set(k, []).get(k)!).push(p);
        }
        const dupSets = [...strict.values()].filter((g) => g.length > 1);

        // (b) nama sama TAPI bukan duplikat ketat (barcode beda) → dikecualikan, lapor saja
        const byName = new Map<string, P[]>();
        for (const p of products) (byName.get(normName(p.name)) ?? byName.set(normName(p.name), []).get(normName(p.name))!).push(p);
        const dupSetIds = new Set(dupSets.flat().map((p) => p.id));
        const excluded = [...byName.values()].filter((g) => g.length > 1 && !g.every((p) => dupSetIds.has(p.id)));

        const toDelete: P[] = [];
        const priceUpdates: { id: string; from: number; to: number }[] = [];
        let blocked = 0;

        console.log(`Total produk: ${products.length}`);
        console.log(`Set DUPLIKAT PERSIS (nama + barcode sama): ${dupSets.length}\n`);
        for (const g of dupSets) {
            // KEEPER: barcode paling valid/scannable dulu (jaga yg ke-scan POS),
            // baru harga termahal, lalu yg ada referensi, lalu terbaru.
            const sorted = [...g].sort((a, b) =>
                barcodeScore(b.code) - barcodeScore(a.code) ||
                b.price - a.price ||
                refs(b) - refs(a) ||
                b.createdAt.getTime() - a.createdAt.getTime());
            const keeper = sorted[0];
            const maxPrice = Math.max(...g.map((p) => p.price));
            const note = maxPrice !== keeper.price ? `  (harga di-update Rp${keeper.price}→Rp${maxPrice})` : "";
            if (maxPrice !== keeper.price) priceUpdates.push({ id: keeper.id, from: keeper.price, to: maxPrice });
            console.log(`■ "${keeper.name}"  (${g.length}x)`);
            console.log(`   KEEP  [${keeper.code ?? "-"}] Rp${keeper.price} bc:${barcodeScore(keeper.code)} ref:${refs(keeper)}${note}`);
            for (const o of sorted.slice(1)) {
                if (refs(o) === 0) { toDelete.push(o); console.log(`   DEL   [${o.code ?? "-"}] Rp${o.price} bc:${barcodeScore(o.code)}`); }
                else { blocked++; console.log(`   KEEP* [${o.code ?? "-"}] Rp${o.price} ref:${refs(o)}  <- ada pesanan/ulasan, tdk dihapus`); }
            }
        }

        console.log(`\n────────── RINGKASAN ──────────`);
        console.log(`Set duplikat persis  : ${dupSets.length}`);
        console.log(`Akan DIHAPUS         : ${toDelete.length}`);
        console.log(`BLOCKED (dibiarkan)  : ${blocked}`);
        console.log(`Harga keeper diupdate: ${priceUpdates.length} (ke harga termahal)`);
        console.log(`\nDIKECUALIKAN (nama sama, barcode BEDA — perlu cek manual): ${excluded.length} grup`);
        for (const g of excluded.slice(0, 30)) {
            console.log(`   "${g[0].name}" (${g.length}x) harga:[${[...new Set(g.map((p) => p.price))].sort((a, b) => a - b).join(", ")}]  kode:[${g.map((p) => p.code ?? "-").join(", ")}]`);
        }
        if (excluded.length > 30) console.log(`   ... (+${excluded.length - 30} grup lagi)`);

        if (!apply) {
            console.log(`\nDRY-RUN saja — tidak ada yang dihapus.`);
            console.log(`Untuk hapus: npx ts-node scripts/dedup-products.ts --apply`);
            return;
        }
        if (toDelete.length === 0) { console.log("\nTidak ada yang bisa dihapus."); return; }

        // Bawa harga termahal ke keeper (barcode benar + harga terbaru).
        if (priceUpdates.length) {
            console.log(`\nUpdate harga ${priceUpdates.length} keeper ke termahal...`);
            for (const u of priceUpdates) {
                await prisma.product.update({ where: { id: u.id }, data: { price: u.to, updatedBy: "dedup-script" } });
            }
        }

        console.log(`\nMENGHAPUS ${toDelete.length} produk duplikat...`);
        const ids = toDelete.map((p) => p.id);
        for (let i = 0; i < ids.length; i += 500) {
            const chunk = ids.slice(i, i + 500);
            await prisma.productView.deleteMany({ where: { productId: { in: chunk } } });
            await prisma.wishlist.deleteMany({ where: { productId: { in: chunk } } });
            const res = await prisma.product.deleteMany({ where: { id: { in: chunk } } });
            console.log(`  batch ${i / 500 + 1}: -${res.count}`);
        }
        console.log(`\n✓ DONE — ${toDelete.length} duplikat persis dihapus.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
