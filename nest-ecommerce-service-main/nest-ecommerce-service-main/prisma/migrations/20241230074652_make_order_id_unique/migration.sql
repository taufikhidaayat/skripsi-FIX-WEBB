/*
  Warnings:

  - A unique constraint covering the columns `[order_id]` on the table `trx_orders` will be added. If there are existing duplicate values, this will fail.
  - Made the column `order_id` on table `trx_orders` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "trx_orders" ALTER COLUMN "order_id" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "trx_orders_order_id_key" ON "trx_orders"("order_id");
