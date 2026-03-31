-- AlterTable
ALTER TABLE "trx_order_items" ADD COLUMN     "price_at_order" DECIMAL(65,30),
ADD COLUMN     "product_name" TEXT;
