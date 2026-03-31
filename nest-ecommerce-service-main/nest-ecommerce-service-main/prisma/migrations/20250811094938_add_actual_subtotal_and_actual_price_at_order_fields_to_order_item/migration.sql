-- AlterTable
ALTER TABLE "trx_order_items" ADD COLUMN     "actual_price_at_order" DECIMAL(65,30),
ADD COLUMN     "actual_subtotal" DECIMAL(65,30);
