/*
  Warnings:

  - Added the required column `unit` to the `mst_products` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "mst_products" ADD COLUMN     "bulk_discount_price" DOUBLE PRECISION,
ADD COLUMN     "discount_percentage" DOUBLE PRECISION,
ADD COLUMN     "discount_price" DOUBLE PRECISION,
ADD COLUMN     "min_quantity_for_discount" INTEGER,
ADD COLUMN     "unit" TEXT NOT NULL;
