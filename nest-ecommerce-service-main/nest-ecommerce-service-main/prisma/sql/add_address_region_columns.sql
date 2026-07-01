-- Tambah kolom terstruktur (nullable) ke mst_user_addresses agar form edit bisa di-prefill.
ALTER TABLE "mst_user_addresses"
  ADD COLUMN IF NOT EXISTS "street"        TEXT,
  ADD COLUMN IF NOT EXISTS "detail"        TEXT,
  ADD COLUMN IF NOT EXISTS "regency_id"    TEXT,
  ADD COLUMN IF NOT EXISTS "regency_name"  TEXT,
  ADD COLUMN IF NOT EXISTS "district_id"   TEXT,
  ADD COLUMN IF NOT EXISTS "district_name" TEXT,
  ADD COLUMN IF NOT EXISTS "village_id"    TEXT,
  ADD COLUMN IF NOT EXISTS "village_name"  TEXT,
  ADD COLUMN IF NOT EXISTS "postal_code"   TEXT;
