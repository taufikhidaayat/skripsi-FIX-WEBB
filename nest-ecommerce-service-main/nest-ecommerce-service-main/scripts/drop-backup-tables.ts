import { PrismaClient } from "@prisma/client";

// Menghapus HANYA tabel yang namanya mengandung "backup".
// Tabel asli (mst_products, mst_brands, mst_categories, dst.) TIDAK akan tersentuh
// karena tidak mengandung kata "backup".
async function main() {
    const prisma = new PrismaClient();
    try {
        const tables = await prisma.$queryRawUnsafe<{ table_name: string }[]>(`
            SELECT c.relname AS table_name
            FROM pg_class c
            JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname = 'public'
              AND c.relkind = 'r'
              AND c.relname ILIKE '%backup%'
            ORDER BY c.relname;
        `);

        console.log("════════════════════════════════════════════");
        console.log("Menghapus tabel backup");
        console.log("════════════════════════════════════════════");

        if (tables.length === 0) {
            console.log("(tidak ada tabel backup — tidak ada yang dihapus)");
            return;
        }

        for (const t of tables) {
            // Penjaga ganda: pastikan benar-benar mengandung "backup".
            if (!t.table_name.toLowerCase().includes("backup")) {
                console.log(`  ! Dilewati (bukan backup): ${t.table_name}`);
                continue;
            }
            await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${t.table_name}"`);
            console.log(`  ✓ Dihapus: ${t.table_name}`);
        }

        console.log("════════════════════════════════════════════");
        console.log(`Selesai. ${tables.length} tabel backup dihapus.`);
        console.log("════════════════════════════════════════════");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error("Gagal:", e.message);
    process.exit(1);
});
