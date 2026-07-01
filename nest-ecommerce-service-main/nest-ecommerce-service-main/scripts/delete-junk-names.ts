import { PrismaClient } from "@prisma/client";

/**
 * Hapus produk yang NAMA-nya bukan nama produk (sisa data bermasalah), mis. "00".
 * Patokan: NAMA tidak mengandung HURUF sama sekali (hanya angka/simbol) → buang,
 * karena yang muncul di layar pelanggan itu nama. KODE diabaikan — produk yang
 * masih punya nama (mis. "Crystalline 600ml") tetap AMAN walau kodenya aneh.
 *
 * FK Restrict melindungi yang pernah dipesan/diulas → dilaporkan "BLOCKED".
 *   (default) DRY-RUN | --apply
 */
const isJunkName = (name: string) => !/[A-Za-z]/.test(name.trim());

async function main() {
    const apply = process.argv.includes("--apply");
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: {
                id: true, name: true, code: true, price: true,
                _count: { select: { orderItems: true, cartItems: true, productRating: true } },
            },
            orderBy: { name: "asc" },
        });
        type P = (typeof products)[number];
        const refs = (p: P) => p._count.orderItems + p._count.cartItems + p._count.productRating;

        const junk = products.filter((p) => isJunkName(p.name));
        const del: P[] = [], blocked: P[] = [];
        console.log(`Produk dgn NAMA tanpa huruf (bukan nama produk): ${junk.length}\n`);
        for (const p of junk) {
            (refs(p) === 0 ? del : blocked).push(p);
            const brk = `pesanan:${p._count.orderItems} keranjang:${p._count.cartItems} ulasan:${p._count.productRating}`;
            console.log(`  ${refs(p) === 0 ? "DEL " : "KEEP"}  name:"${p.name}"   code:[${p.code ?? "-"}]  Rp${p.price}  (${brk})`);
        }
        console.log(`\nAkan DIHAPUS: ${del.length}  |  BLOCKED (ada pesanan/ulasan): ${blocked.length}`);

        if (!apply) { console.log(`\nDRY-RUN saja. Untuk hapus: npx ts-node scripts/delete-junk-names.ts --apply`); return; }
        if (!del.length) { console.log("\nTidak ada yang dihapus."); return; }

        const ids = del.map((p) => p.id);
        await prisma.productView.deleteMany({ where: { productId: { in: ids } } });
        await prisma.wishlist.deleteMany({ where: { productId: { in: ids } } });
        const r = await prisma.product.deleteMany({ where: { id: { in: ids } } });
        console.log(`\n✓ DONE — ${r.count} produk nama-aneh dihapus.`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => { console.error("Failed:", e.message); process.exit(1); });
