/*
  Warnings:

  - You are about to drop the column `order_id` on the `trx_product_ratings` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[order_item_id,user_id]` on the table `trx_product_ratings` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `order_item_id` to the `trx_product_ratings` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "trx_product_ratings" DROP CONSTRAINT "trx_product_ratings_order_id_fkey";

-- DropIndex
DROP INDEX "trx_product_ratings_product_id_user_id_key";

-- AlterTable
ALTER TABLE "trx_product_ratings" DROP COLUMN "order_id",
ADD COLUMN     "order_item_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "_OrderToProductRating" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_OrderToProductRating_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_OrderToProductRating_B_index" ON "_OrderToProductRating"("B");

-- CreateIndex
CREATE UNIQUE INDEX "trx_product_ratings_order_item_id_user_id_key" ON "trx_product_ratings"("order_item_id", "user_id");

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "trx_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderToProductRating" ADD CONSTRAINT "_OrderToProductRating_A_fkey" FOREIGN KEY ("A") REFERENCES "trx_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderToProductRating" ADD CONSTRAINT "_OrderToProductRating_B_fkey" FOREIGN KEY ("B") REFERENCES "trx_product_ratings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
