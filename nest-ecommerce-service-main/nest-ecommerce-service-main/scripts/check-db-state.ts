import { PrismaClient } from "@prisma/client";

async function main() {
    const prisma = new PrismaClient();

    try {
        console.log("════════════════════════════════════════════");
        console.log("Database State Check");
        console.log("════════════════════════════════════════════\n");

        const [
            productCount,
            brandCount,
            categoryCount,
            orderItemCount,
            cartItemCount,
            productRatingCount,
        ] = await Promise.all([
            prisma.product.count(),
            prisma.brand.count(),
            prisma.category.count(),
            prisma.orderItem.count(),
            prisma.cartItem.count(),
            prisma.productRating.count(),
        ]);

        console.log(`Products:        ${productCount}`);
        console.log(`Brands:          ${brandCount}`);
        console.log(`Categories:      ${categoryCount}`);
        console.log();
        console.log("FK dependencies on Product:");
        console.log(`  OrderItems:    ${orderItemCount}`);
        console.log(`  CartItems:     ${cartItemCount}`);
        console.log(`  ProductRatings:${productRatingCount}`);
        console.log();

        const hasFkData = orderItemCount > 0 || cartItemCount > 0 || productRatingCount > 0;

        if (hasFkData) {
            console.log("⚠️  WARNING: Product has dependent data.");
            console.log("   Deleting all products will FAIL due to FK constraints.");
            console.log("   Either:");
            console.log("   - Delete OrderItem/CartItem/ProductRating first (loses history)");
            console.log("   - Or skip delete and use createMany with skipDuplicates (safer)");
        } else {
            console.log("✓ No FK dependencies. Safe to delete all products.");
        }
        console.log();
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
