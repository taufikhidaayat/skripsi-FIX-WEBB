-- CreateTable
CREATE TABLE "mst_products" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "category_id" UUID,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_categories" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_categories_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "mst_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
