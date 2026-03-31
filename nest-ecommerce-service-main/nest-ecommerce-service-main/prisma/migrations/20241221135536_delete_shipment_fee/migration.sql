/*
  Warnings:

  - You are about to drop the column `shipping_fee` on the `trx_orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "trx_orders" DROP COLUMN "shipping_fee";
