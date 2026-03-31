-- AlterTable
ALTER TABLE "trx_orders" ALTER COLUMN "payment_status" SET DEFAULT 'UNPAID';

-- AlterTable
ALTER TABLE "trx_payments" ALTER COLUMN "payment_status" SET DEFAULT 'UNPAID';
