-- Fuzzy search (typo-tolerant) pakai trigram similarity.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Index GIN trigram untuk mempercepat ILIKE '%...%' & word_similarity pada kolom nama.
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON mst_products USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_brands_name_trgm ON mst_brands USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_categories_name_trgm ON mst_categories USING gin (name gin_trgm_ops);
