-- AlterTable
ALTER TABLE "mst_products" ADD COLUMN     "purchase_price" DECIMAL(65,30);

-- AlterTable
ALTER TABLE "trx_order_items" ADD COLUMN     "latest_purchase_price" DECIMAL(65,30);
