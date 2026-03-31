/*
  Warnings:

  - You are about to drop the column `productId` on the `trx_cart_items` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `trx_cart_items` table. All the data in the column will be lost.
  - Added the required column `product_id` to the `trx_cart_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `trx_cart_items` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "trx_cart_items" DROP CONSTRAINT "trx_cart_items_productId_fkey";

-- DropForeignKey
ALTER TABLE "trx_cart_items" DROP CONSTRAINT "trx_cart_items_userId_fkey";

-- AlterTable
ALTER TABLE "trx_cart_items" DROP COLUMN "productId",
DROP COLUMN "userId",
ADD COLUMN     "product_id" UUID NOT NULL,
ADD COLUMN     "user_id" UUID NOT NULL;

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
