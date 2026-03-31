-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'SHIPPED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('BANK_TRANSFER', 'QRIS', 'COD');

-- CreateTable
CREATE TABLE "trx_orders" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "payment_method" "PaymentMethod" NOT NULL,
    "total_price" DECIMAL(65,30) NOT NULL,
    "shipping_fee" DECIMAL(65,30),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(65,30) NOT NULL,
    "subtotal" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_payments" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "payment_proof" TEXT,
    "transaction_id" TEXT,
    "paid_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_order_histories" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "status" "OrderStatus" NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "trx_order_histories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trx_payments_order_id_key" ON "trx_payments"("order_id");

-- AddForeignKey
ALTER TABLE "trx_orders" ADD CONSTRAINT "trx_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_items" ADD CONSTRAINT "trx_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_items" ADD CONSTRAINT "trx_order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_payments" ADD CONSTRAINT "trx_payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_histories" ADD CONSTRAINT "trx_order_histories_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
