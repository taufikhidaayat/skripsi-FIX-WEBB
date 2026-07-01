// One-off: re-create the "Galeri Maduku" category that the normalization script
// (recategorize.ts) deleted while it was empty. It's a featured category that the
// storefront hardcodes as a card + banner (link: /products?category=galeri maduku),
// so the DB row must exist for products to be assignable to it.
//
// Run: node scripts/add-galeri-maduku.js
const { PrismaClient } = require("@prisma/client");

async function main() {
    const prisma = new PrismaClient();
    try {
        const existing = await prisma.category.findFirst({
            where: { name: { equals: "Galeri Maduku", mode: "insensitive" } },
            select: { id: true, name: true },
        });
        if (existing) {
            console.log(`Sudah ada: "${existing.name}" (id=${existing.id}) — tidak membuat duplikat.`);
            return;
        }

        // createdBy wajib diisi → pakai user ADMIN (fallback: user mana pun).
        const creator =
            (await prisma.user.findFirst({ where: { role: "ADMIN" }, select: { id: true, email: true } })) ??
            (await prisma.user.findFirst({ select: { id: true, email: true } }));
        if (!creator) {
            console.error("Tidak ada user untuk createdBy. Batal.");
            process.exitCode = 1;
            return;
        }

        const created = await prisma.category.create({
            data: {
                name: "Galeri Maduku",
                description: "Koleksi madu asli alami Maduku.",
                createdBy: creator.id,
            },
            select: { id: true, name: true },
        });
        console.log(`Kategori dibuat: "${created.name}" (id=${created.id}), createdBy=${creator.email}`);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});
