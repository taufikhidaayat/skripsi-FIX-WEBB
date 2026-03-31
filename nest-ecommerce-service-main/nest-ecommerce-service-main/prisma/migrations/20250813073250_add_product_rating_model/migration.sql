-- CreateTable
CREATE TABLE "trx_product_ratings" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_product_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trx_product_ratings_product_id_user_id_key" ON "trx_product_ratings"("product_id", "user_id");

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
