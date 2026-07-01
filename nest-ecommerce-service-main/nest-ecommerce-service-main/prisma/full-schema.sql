-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ReviewReportReason" AS ENUM ('SPAM', 'ABUSIVE', 'IRRELEVANT', 'MISLEADING', 'OTHER');

-- CreateEnum
CREATE TYPE "PointTransactionType" AS ENUM ('EARN_REVIEW', 'REDEEM_ORDER', 'ADJUST');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'PAID', 'PROCESSING', 'READY_FOR_PICKUP', 'SHIPPED', 'ON_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('PICKUP', 'DELIVERY');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('BANK_TRANSFER', 'QRIS', 'POS');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateTable
CREATE TABLE "mst_products" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "image_url" TEXT,
    "category_id" UUID,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "brand_id" UUID,
    "bulk_discount_enabled" BOOLEAN NOT NULL DEFAULT true,
    "bulk_discount_price" DOUBLE PRECISION,
    "discount_percentage" DOUBLE PRECISION,
    "discount_price" DOUBLE PRECISION,
    "min_quantity_for_discount" INTEGER,
    "unit" TEXT NOT NULL,
    "code" TEXT,
    "average_rating" DOUBLE PRECISION DEFAULT 0,
    "rating_count" INTEGER DEFAULT 0,
    "weight" DOUBLE PRECISION,
    "weight_unit" TEXT,
    "purchase_price" DECIMAL(15,2),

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
    "address" TEXT NOT NULL,
    "birth_date" TIMESTAMP(3) NOT NULL,
    "last_login_at" TIMESTAMP(3) NOT NULL,
    "phone" TEXT NOT NULL,
    "language_preference" TEXT DEFAULT 'en',
    "profile_image_url" TEXT,
    "gender" "Gender" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "verification_expires_at" TIMESTAMP(3),
    "verification_token" TEXT,
    "reset_token" TEXT,
    "reset_token_expires_at" TIMESTAMP(3),
    "password_change_count" INTEGER NOT NULL DEFAULT 0,
    "password_change_window_start" TIMESTAMP(3),
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "points" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "mst_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_search_queries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "query" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_search_queries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_product_views" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_product_views_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_wishlists" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_wishlists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_user_addresses" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "recipient_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "street" TEXT,
    "detail" TEXT,
    "regency_id" TEXT,
    "regency_name" TEXT,
    "district_id" TEXT,
    "district_name" TEXT,
    "village_id" TEXT,
    "village_name" TEXT,
    "postal_code" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_user_addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_email_logs" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mst_email_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_orders" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "payment_method" "PaymentMethod" NOT NULL,
    "total_price" DECIMAL(15,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "order_id" TEXT NOT NULL,
    "note" TEXT,
    "payment_method_update_count" INTEGER NOT NULL DEFAULT 0,
    "created_by" TEXT,
    "updated_by" TEXT,
    "amount_paid" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "order_type" "OrderType" NOT NULL DEFAULT 'PICKUP',
    "delivery_address" TEXT,
    "delivery_phone" TEXT,
    "delivery_notes" TEXT,
    "delivery_latitude" DOUBLE PRECISION,
    "delivery_longitude" DOUBLE PRECISION,
    "delivery_distance" DOUBLE PRECISION,
    "delivery_proof_url" TEXT,
    "delivered_at" TIMESTAMP(3),
    "first_purchase_discount" BOOLEAN NOT NULL DEFAULT false,
    "discount_percent" DOUBLE PRECISION,
    "discount_amount" DECIMAL(15,2),
    "points_redeemed" INTEGER NOT NULL DEFAULT 0,
    "unique_code" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "trx_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "subtotal" DECIMAL(15,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "price_at_order" DECIMAL(15,2),
    "product_name" TEXT,
    "price_type" TEXT NOT NULL DEFAULT 'REGULAR',
    "product_image_url" TEXT,
    "actual_price_at_order" DECIMAL(15,2),
    "actual_subtotal" DECIMAL(15,2),
    "is_reviewed" BOOLEAN NOT NULL DEFAULT false,
    "latest_purchase_price" DECIMAL(15,2),

    CONSTRAINT "trx_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_returns" (
    "id" UUID NOT NULL,
    "order_item_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "photo_url" TEXT NOT NULL,
    "refund_amount" DECIMAL(15,2) NOT NULL,
    "admin_notes" TEXT,
    "replaced_from_distributor" BOOLEAN NOT NULL DEFAULT false,
    "replaced_at" TIMESTAMP(3),
    "replacement_notes" TEXT,
    "replaced_by" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_returns_pkey" PRIMARY KEY ("id")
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
    "created_by" TEXT,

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
    "description" TEXT,
    "sequence" INTEGER NOT NULL DEFAULT 0,
    "created_by" TEXT,
    "updated_by" TEXT,
    "link_type" TEXT,
    "link_value" TEXT,

    CONSTRAINT "mst_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_bank_accounts" (
    "id" UUID NOT NULL,
    "bank_name" TEXT,
    "bank_account_number" TEXT,
    "account_holder" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "qris_media_id" UUID,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,

    CONSTRAINT "mst_bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_cart_items" (
    "id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price_type" TEXT NOT NULL DEFAULT 'REGULAR',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "product_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,

    CONSTRAINT "trx_cart_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_product_ratings" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "order_item_id" UUID NOT NULL,
    "is_public" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3),
    "points_awarded" INTEGER NOT NULL DEFAULT 0,
    "edit_count" INTEGER NOT NULL DEFAULT 0,
    "is_hidden" BOOLEAN NOT NULL DEFAULT false,
    "hidden_at" TIMESTAMP(3),
    "hidden_by" UUID,

    CONSTRAINT "trx_product_ratings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_review_reports" (
    "id" UUID NOT NULL,
    "review_id" UUID NOT NULL,
    "reporter_id" UUID NOT NULL,
    "reason" "ReviewReportReason" NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_review_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_point_transactions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "order_id" UUID,
    "amount" INTEGER NOT NULL,
    "type" "PointTransactionType" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trx_point_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_distributors" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL,
    "amount" DECIMAL(15,2) NOT NULL,
    "note" TEXT,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_distributors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trx_expenses" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unit_price" DECIMAL(15,2) NOT NULL,
    "total_price" DECIMAL(15,2) NOT NULL,
    "transaction_date" TIMESTAMP(3) NOT NULL,
    "note" TEXT,
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trx_expenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_store_settings" (
    "id" UUID NOT NULL,
    "store_name" TEXT NOT NULL,
    "store_address" TEXT,
    "store_latitude" DOUBLE PRECISION NOT NULL,
    "store_longitude" DOUBLE PRECISION NOT NULL,
    "max_delivery_radius" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "min_purchase_delivery" DOUBLE PRECISION NOT NULL DEFAULT 500000,
    "first_purchase_discount_enabled" BOOLEAN NOT NULL DEFAULT true,
    "first_purchase_discount_percent" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_store_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mst_announcements" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "created_by" TEXT NOT NULL,
    "updated_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mst_announcements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_OrderToProductRating" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_OrderToProductRating_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "mst_products_code_key" ON "mst_products"("code");

-- CreateIndex
CREATE UNIQUE INDEX "mst_categories_name_key" ON "mst_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mst_brands_name_key" ON "mst_brands"("name");

-- CreateIndex
CREATE UNIQUE INDEX "mst_users_email_key" ON "mst_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "mst_users_verification_token_key" ON "mst_users"("verification_token");

-- CreateIndex
CREATE UNIQUE INDEX "mst_users_reset_token_key" ON "mst_users"("reset_token");

-- CreateIndex
CREATE INDEX "trx_search_queries_user_id_created_at_idx" ON "trx_search_queries"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "trx_search_queries_user_id_query_key" ON "trx_search_queries"("user_id", "query");

-- CreateIndex
CREATE INDEX "trx_product_views_user_id_viewed_at_idx" ON "trx_product_views"("user_id", "viewed_at");

-- CreateIndex
CREATE UNIQUE INDEX "trx_product_views_user_id_product_id_key" ON "trx_product_views"("user_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "trx_wishlists_user_id_product_id_key" ON "trx_wishlists"("user_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "trx_orders_order_id_key" ON "trx_orders"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "trx_payments_order_id_key" ON "trx_payments"("order_id");

-- CreateIndex
CREATE INDEX "trx_product_ratings_product_id_is_hidden_idx" ON "trx_product_ratings"("product_id", "is_hidden");

-- CreateIndex
CREATE UNIQUE INDEX "trx_product_ratings_order_item_id_user_id_key" ON "trx_product_ratings"("order_item_id", "user_id");

-- CreateIndex
CREATE INDEX "trx_review_reports_review_id_idx" ON "trx_review_reports"("review_id");

-- CreateIndex
CREATE UNIQUE INDEX "trx_review_reports_review_id_reporter_id_key" ON "trx_review_reports"("review_id", "reporter_id");

-- CreateIndex
CREATE INDEX "trx_point_transactions_user_id_created_at_idx" ON "trx_point_transactions"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "_OrderToProductRating_B_index" ON "_OrderToProductRating"("B");

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "mst_brands"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mst_products" ADD CONSTRAINT "mst_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "mst_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_search_queries" ADD CONSTRAINT "trx_search_queries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_views" ADD CONSTRAINT "trx_product_views_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_views" ADD CONSTRAINT "trx_product_views_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_wishlists" ADD CONSTRAINT "trx_wishlists_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_wishlists" ADD CONSTRAINT "trx_wishlists_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mst_user_addresses" ADD CONSTRAINT "mst_user_addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_orders" ADD CONSTRAINT "trx_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_items" ADD CONSTRAINT "trx_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_items" ADD CONSTRAINT "trx_order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_returns" ADD CONSTRAINT "trx_returns_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "trx_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_payments" ADD CONSTRAINT "trx_payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_order_histories" ADD CONSTRAINT "trx_order_histories_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mst_bank_accounts" ADD CONSTRAINT "mst_bank_accounts_qris_media_id_fkey" FOREIGN KEY ("qris_media_id") REFERENCES "mst_media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_cart_items" ADD CONSTRAINT "trx_cart_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "trx_order_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "mst_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_product_ratings" ADD CONSTRAINT "trx_product_ratings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_review_reports" ADD CONSTRAINT "trx_review_reports_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "trx_product_ratings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_review_reports" ADD CONSTRAINT "trx_review_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_point_transactions" ADD CONSTRAINT "trx_point_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "mst_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trx_point_transactions" ADD CONSTRAINT "trx_point_transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "trx_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderToProductRating" ADD CONSTRAINT "_OrderToProductRating_A_fkey" FOREIGN KEY ("A") REFERENCES "trx_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OrderToProductRating" ADD CONSTRAINT "_OrderToProductRating_B_fkey" FOREIGN KEY ("B") REFERENCES "trx_product_ratings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

