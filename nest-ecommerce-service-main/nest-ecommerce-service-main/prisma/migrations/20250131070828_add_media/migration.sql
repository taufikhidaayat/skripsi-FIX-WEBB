-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'SHIPPED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('BANK_TRANSFER', 'QRIS', 'COD');

-- CreateTable
CREATE TABLE "mst_products" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "image_url" TEXT,
    "image_url_input" TEXT,
    "category_id" UUID,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "brand_id" UUID,

    CONSTRAINT "mst_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_categories" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_brands" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "logo_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_orders" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "payment_method" "PaymentMethod" NOT NULL,
    "total_price" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "order_id" TEXT NOT NULL,

    CONSTRAINT "trx_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "subtotal" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_payments" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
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

-- CreateTable
CREATE TABLE "mst_media" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "media_type" TEXT,
    "url" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_media_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mst_categories_name_key" ON "mst_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mst_brands_name_key" ON "mst_brands"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mst_users_email_key" ON "mst_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "trx_orders_order_id_key" ON "trx_orders"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "trx_payments_order_id_key" ON "trx_payments"("order_id");

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "mst_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "mst_brands"("id") ON DELETE SET NULL ON UPDATE CASCADE;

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
