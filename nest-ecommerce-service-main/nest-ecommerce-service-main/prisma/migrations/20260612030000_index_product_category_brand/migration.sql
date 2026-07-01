-- Index FK produk (Prisma tidak auto-index FK di Postgres). Mempercepat query
-- rekomendasi (categoryId/brandId IN ...) & filter kategori/brand di halaman produk.
CREATE INDEX IF NOT EXISTS idx_products_category_id ON mst_products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand_id ON mst_products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_stock ON mst_products(stock);
