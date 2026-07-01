import { PrismaClient } from "@prisma/client";

async function main() {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            where: { categoryId: null },
            select: { name: true },
            orderBy: { name: "asc" },
        });
        console.log(`Total uncategorized: ${products.length}\n`);
        products.forEach((p) => console.log(p.name));
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
