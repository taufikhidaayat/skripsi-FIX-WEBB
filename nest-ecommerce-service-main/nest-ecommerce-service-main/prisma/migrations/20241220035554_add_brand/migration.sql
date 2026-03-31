-- AlterTable
ALTER TABLE "mst_products" ADD COLUMN     "brand_id" UUID;

-- CreateTable
CREATE TABLE "mst_brands" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "logo_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_brands_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mst_brands_name_key" ON "mst_brands"("name");

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "mst_brands"("id") ON DELETE SET NULL ON UPDATE CASCADE;
