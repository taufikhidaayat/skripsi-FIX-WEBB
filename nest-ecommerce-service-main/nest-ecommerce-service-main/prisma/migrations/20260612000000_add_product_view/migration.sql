-- CreateTable
CREATE TABLE "trx_product_views" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_product_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trx_product_views_user_id_viewed_at_idx" ON "trx_product_views"("user_id", "viewed_at");

-- CreateIndex
CREATE UNIQUE INDEX "trx_product_views_user_id_product_id_key" ON "trx_product_views"("user_id", "product_id");

-- AddForeignKey
ALTER TABLE "trx_product_views" ADD CONSTRAINT "trx_product_views_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_views" ADD CONSTRAINT "trx_product_views_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
