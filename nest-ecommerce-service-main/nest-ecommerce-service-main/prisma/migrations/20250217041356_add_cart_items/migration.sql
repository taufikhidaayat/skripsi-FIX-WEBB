-- CreateTable
CREATE TABLE "trx_cart_items" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price_type" TEXT NOT NULL DEFAULT 'REGULAR',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_cart_items_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_userId_fkey" FOREIGN KEY ("userId") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
