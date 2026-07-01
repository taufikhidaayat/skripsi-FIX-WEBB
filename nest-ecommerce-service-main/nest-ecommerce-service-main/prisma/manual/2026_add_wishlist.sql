-- Wishlist (favourite products) — manual migration applied via `prisma db execute`
-- because `prisma migrate dev` can't create a Supabase shadow database.
-- Idempotent: safe to run more than once.

CREATE TABLE IF NOT EXISTS "trx_wishlists" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "trx_wishlists_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "trx_wishlists_user_id_product_id_key"
    ON "trx_wishlists" ("user_id", "product_id");

DO $$ BEGIN
    ALTER TABLE "trx_wishlists"
        ADD CONSTRAINT "trx_wishlists_product_id_fkey"
        FOREIGN KEY ("product_id") REFERENCES "mst_products" ("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    ALTER TABLE "trx_wishlists"
        ADD CONSTRAINT "trx_wishlists_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "mst_users" ("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
