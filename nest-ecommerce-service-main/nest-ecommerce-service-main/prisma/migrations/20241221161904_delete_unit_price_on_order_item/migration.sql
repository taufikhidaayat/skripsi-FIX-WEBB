/*
  Warnings:

  - You are about to drop the column `unit_price` on the `trx_order_items` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "trx_order_items" DROP COLUMN "unit_price";
