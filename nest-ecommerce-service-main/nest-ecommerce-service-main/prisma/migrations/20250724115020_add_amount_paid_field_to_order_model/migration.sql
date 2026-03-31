-- AlterTable
ALTER TABLE "trx_orders" ADD COLUMN     "amount_paid" DECIMAL(65,30) NOT NULL DEFAULT 0;
