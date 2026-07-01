import { PrismaClient } from "@prisma/client";

// READ-ONLY: hanya menampilkan daftar tabel backup, tidak menghapus apa pun.
async function main() {
    const prisma = new PrismaClient();
    try {
        const rows = await prisma.$queryRawUnsafe<
            { table_name: string; size: string; rows: bigint }[]
        >(`
            SELECT
                c.relname AS table_name,
                pg_size_pretty(pg_total_relation_size(c.oid)) AS size,
                c.reltuples::bigint AS rows
            FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'public'
              AND c.relkind = 'r'
              AND (c.relname ILIKE '%backup%'
                   OR c.relname ILIKE '%_bak%'
                   OR c.relname ILIKE '%_old%'
                   OR c.relname ILIKE '%_copy%'
                   OR c.relname ~ '_[0-9]{8,}')
            ORDER BY c.relname;
        `);

        console.log("════════════════════════════════════════════");
        console.log("Tabel yang TERINDIKASI backup / salinan");
        console.log("════════════════════════════════════════════");
        if (rows.length === 0) {
            console.log("(tidak ada tabel backup ditemukan)");
        } else {
            for (const r of rows) {
                console.log(`  • ${r.table_name}  —  ~${r.rows} baris, ${r.size}`);
            }
            console.log(`\nTotal: ${rows.length} tabel`);
        }
        console.log("════════════════════════════════════════════");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error("Gagal:", e.message);
    process.exit(1);
});
