/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `mst_products` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "mst_products" ADD COLUMN     "code" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "mst_products_code_key" ON "mst_products"("code");
