# TABEL BASIS DATA - SISTEM E-COMMERCE

> Database: PostgreSQL | ORM: Prisma | Prefix tabel: `mst_` (master), `trx_` (transaksi)

---

## ERD (Entity Relationship Diagram)

```mermaid
erDiagram
    mst_users ||--o{ mst_user_addresses : "has"
    mst_users ||--o{ trx_cart_items : "has"
    mst_users ||--o{ trx_orders : "places"
    mst_users ||--o{ trx_product_ratings : "writes"

    mst_products }o--|| mst_categories : "belongs to"
    mst_products }o--|| mst_brands : "belongs to"
    mst_products ||--o{ trx_cart_items : "in"
    mst_products ||--o{ trx_order_items : "in"
    mst_products ||--o{ trx_product_ratings : "receives"

    trx_orders ||--|{ trx_order_items : "contains"
    trx_orders ||--o{ trx_order_history : "has"
    trx_orders ||--o| trx_payments : "has"

    trx_order_items ||--o{ trx_product_ratings : "generates"

    mst_bank_accounts }o--o| mst_media : "has QRIS"
```

---

## 1. Tabel: mst_users (Pengguna)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key (auto-generated) |
| `name` | VARCHAR | NOT NULL | Nama lengkap pengguna |
| `email` | VARCHAR | UNIQUE, NOT NULL | Email (untuk login) |
| `password` | VARCHAR | NOT NULL | Password ter-hash (bcrypt) |
| `role` | ENUM(USER, ADMIN) | DEFAULT 'USER' | Peran pengguna |
| `address` | TEXT | NOT NULL | Alamat lengkap |
| `birth_date` | TIMESTAMP | NOT NULL | Tanggal lahir |
| `last_login_at` | TIMESTAMP | NOT NULL | Waktu terakhir login |
| `phone` | VARCHAR | NOT NULL | Nomor telepon |
| `gender` | ENUM(MALE, FEMALE, OTHER) | NOT NULL | Jenis kelamin |
| `language_preference` | VARCHAR | DEFAULT 'en' | Preferensi bahasa |
| `profile_image_url` | VARCHAR | NULLABLE | URL foto profil |
| `is_active` | BOOLEAN | DEFAULT TRUE | Status aktif akun |
| `is_verified` | BOOLEAN | DEFAULT FALSE | Status verifikasi email |
| `verification_token` | VARCHAR | UNIQUE, NULLABLE | Token verifikasi email |
| `verification_expires_at` | TIMESTAMP | NULLABLE | Waktu kadaluarsa token |
| `reset_token` | VARCHAR | UNIQUE, NULLABLE | Token reset password |
| `reset_token_expires_at` | TIMESTAMP | NULLABLE | Waktu kadaluarsa reset token |
| `latitude` | FLOAT | NULLABLE | Koordinat lokasi pengguna |
| `longitude` | FLOAT | NULLABLE | Koordinat lokasi pengguna |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu pembuatan akun |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

---

## 2. Tabel: mst_user_addresses (Alamat Pengguna)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `user_id` | UUID | FK → mst_users | Pemilik alamat |
| `label` | VARCHAR | NOT NULL | Label alamat (Rumah, Kantor, dll) |
| `recipient_name` | VARCHAR | NOT NULL | Nama penerima |
| `phone` | VARCHAR | NOT NULL | Nomor telepon penerima |
| `address` | TEXT | NOT NULL | Alamat lengkap |
| `latitude` | FLOAT | NOT NULL | Koordinat GPS |
| `longitude` | FLOAT | NOT NULL | Koordinat GPS |
| `is_default` | BOOLEAN | DEFAULT FALSE | Alamat utama |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 3. Tabel: mst_products (Produk)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `name` | VARCHAR | NOT NULL | Nama produk |
| `description` | TEXT | NULLABLE | Deskripsi produk |
| `price` | FLOAT | NOT NULL | Harga jual reguler |
| `discount_percentage` | FLOAT | NULLABLE | Persentase diskon (%) |
| `discount_price` | FLOAT | NULLABLE | Harga setelah diskon |
| `bulk_discount_price` | FLOAT | NULLABLE | Harga grosir (bulk) |
| `min_quantity_for_discount` | INT | NULLABLE | Minimum qty untuk harga grosir |
| `stock` | INT | DEFAULT 0 | Jumlah stok tersedia |
| `image_url` | VARCHAR | NULLABLE | URL gambar produk |
| `unit` | VARCHAR | NOT NULL | Satuan produk (pcs, kg, liter, dll) |
| `code` | VARCHAR | UNIQUE, NULLABLE | Kode produk |
| `average_rating` | FLOAT | DEFAULT 0 | Rata-rata rating |
| `rating_count` | INT | DEFAULT 0 | Jumlah ulasan |
| `weight` | FLOAT | NULLABLE | Berat produk |
| `weight_unit` | VARCHAR | NULLABLE | Satuan berat (kg, gram) |
| `purchase_price` | DECIMAL | NULLABLE | Harga beli/modal produk |
| `category_id` | UUID | FK → mst_categories, NULLABLE | Kategori produk |
| `brand_id` | UUID | FK → mst_brands, NULLABLE | Brand produk |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah terakhir |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 4. Tabel: mst_categories (Kategori)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `name` | VARCHAR | UNIQUE, NOT NULL | Nama kategori |
| `description` | TEXT | NULLABLE | Deskripsi kategori |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 5. Tabel: mst_brands (Brand)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `name` | VARCHAR | UNIQUE, NOT NULL | Nama brand |
| `description` | TEXT | NULLABLE | Deskripsi brand |
| `logo_url` | VARCHAR | NULLABLE | URL logo brand |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 6. Tabel: trx_cart_items (Item Keranjang)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `user_id` | UUID | FK → mst_users | Pemilik keranjang |
| `product_id` | UUID | FK → mst_products | Produk yang ditambahkan |
| `quantity` | INT | DEFAULT 1 | Jumlah produk |
| `price_type` | VARCHAR | DEFAULT 'REGULAR' | Tipe harga (REGULAR/BULK) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu ditambahkan |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 7. Tabel: trx_orders (Pesanan)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `order_id` | VARCHAR | UNIQUE, NOT NULL | ID order yang tampil ke user (e.g. ORD-2026-001) |
| `user_id` | UUID | FK → mst_users | Pelanggan yang memesan |
| `order_status` | ENUM | DEFAULT 'PENDING' | Status pesanan |
| `payment_status` | ENUM | DEFAULT 'UNPAID' | Status pembayaran |
| `payment_method` | ENUM | NOT NULL | Metode pembayaran |
| `total_price` | DECIMAL | NOT NULL | Total harga pesanan |
| `amount_paid` | DECIMAL | DEFAULT 0 | Jumlah yang sudah dibayar |
| `order_type` | ENUM(PICKUP, DELIVERY) | DEFAULT 'PICKUP' | Tipe pengambilan |
| `delivery_address` | TEXT | NULLABLE | Alamat tujuan pengiriman |
| `delivery_phone` | VARCHAR | NULLABLE | Telepon penerima |
| `delivery_notes` | TEXT | NULLABLE | Catatan pengiriman |
| `delivery_latitude` | FLOAT | NULLABLE | Koordinat tujuan |
| `delivery_longitude` | FLOAT | NULLABLE | Koordinat tujuan |
| `delivery_distance` | FLOAT | NULLABLE | Jarak pengiriman (km) |
| `delivery_proof_url` | VARCHAR | NULLABLE | Foto bukti pengiriman |
| `delivered_at` | TIMESTAMP | NULLABLE | Waktu diterima |
| `note` | TEXT | NULLABLE | Catatan order dari customer |
| `payment_method_update_count` | INT | DEFAULT 0 | Hitungan ubah metode bayar |
| `created_by` | VARCHAR | NULLABLE | Dibuat oleh (ID user/admin) |
| `updated_by` | VARCHAR | NULLABLE | Diperbarui oleh |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu pesanan dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

**Nilai ENUM OrderStatus:** `PENDING` → `PAID` → `PROCESSING` → `READY_FOR_PICKUP` / `SHIPPED` → `ON_DELIVERY` → `DELIVERED` / `DELIVERY_FAILED` → `COMPLETED` / `CANCELLED`

---

## 8. Tabel: trx_order_items (Item Pesanan)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `order_id` | UUID | FK → trx_orders | Pesanan yang terkait |
| `product_id` | UUID | FK → mst_products | Produk yang dipesan |
| `quantity` | INT | NOT NULL | Jumlah yang dipesan |
| `subtotal` | DECIMAL | DEFAULT 0 | Total harga item ini |
| `product_name` | VARCHAR | NULLABLE | Nama produk (snapshot saat order) |
| `price_at_order` | DECIMAL | NULLABLE | Harga produk saat order |
| `actual_price_at_order` | DECIMAL | NULLABLE | Harga modal saat order |
| `actual_subtotal` | DECIMAL | NULLABLE | Subtotal berdasarkan harga modal |
| `price_type` | VARCHAR | DEFAULT 'REGULAR' | Tipe harga yang digunakan |
| `product_image_url` | VARCHAR | NULLABLE | Foto produk (snapshot) |
| `latest_purchase_price` | DECIMAL | NULLABLE | Harga beli terkini |
| `is_reviewed` | BOOLEAN | DEFAULT FALSE | Sudah direview atau belum |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 9. Tabel: trx_order_history (Riwayat Status Order)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `order_id` | UUID | FK → trx_orders | Pesanan yang terkait |
| `status` | VARCHAR | NOT NULL | Status baru saat itu |
| `note` | TEXT | NULLABLE | Catatan perubahan status |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu perubahan status |
| `created_by` | VARCHAR | NULLABLE | Siapa yang mengubah status |

---

## 10. Tabel: trx_payments (Pembayaran)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `order_id` | UUID | FK → trx_orders, UNIQUE | Satu order satu payment |
| `payment_status` | ENUM | DEFAULT 'UNPAID' | Status pembayaran |
| `payment_proof` | VARCHAR | NULLABLE | URL foto bukti pembayaran |
| `transaction_id` | VARCHAR | NULLABLE | ID transaksi eksternal |
| `paid_at` | TIMESTAMP | NULLABLE | Waktu pembayaran dikonfirmasi |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu record dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

**Nilai ENUM PaymentStatus:** `UNPAID` | `PENDING` | `CONFIRMED` | `FAILED` | `CANCELLED` | `REJECTED`

---

## 11. Tabel: trx_product_ratings (Rating & Ulasan)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `product_id` | UUID | FK → mst_products | Produk yang diulas |
| `user_id` | UUID | FK → mst_users | Customer yang memberi ulasan |
| `order_item_id` | UUID | FK → trx_order_items | Item order yang diulas |
| `rating` | INT | NOT NULL, 1-5 | Bintang rating |
| `comment` | TEXT | NULLABLE | Komentar ulasan |
| `is_public` | BOOLEAN | DEFAULT TRUE | Tampil publik atau tidak |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu ulasan dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

**Unique constraint:** `(order_item_id, user_id)` — satu item order hanya bisa diulas sekali oleh satu user

---

## 12. Tabel: mst_bank_accounts (Rekening Bank)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `bank_name` | VARCHAR | NULLABLE | Nama bank (BCA, BRI, dll) |
| `bank_account_number` | VARCHAR | NULLABLE | Nomor rekening |
| `account_holder` | VARCHAR | NULLABLE | Nama pemilik rekening |
| `is_active` | BOOLEAN | DEFAULT TRUE | Status aktif rekening |
| `qris_media_id` | UUID | FK → mst_media, NULLABLE | File gambar QRIS |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 13. Tabel: mst_media (File Media)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `filename` | VARCHAR | NOT NULL | Nama file asli |
| `url` | VARCHAR | NOT NULL | URL file di Cloudinary |
| `mime_type` | VARCHAR | NOT NULL | Tipe MIME (image/png, dll) |
| `size` | INT | NOT NULL | Ukuran file (bytes) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu upload |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 14. Tabel: mst_announcements (Pengumuman)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `title` | VARCHAR | NOT NULL | Judul pengumuman |
| `content` | TEXT | NOT NULL | Isi pengumuman |
| `is_active` | BOOLEAN | DEFAULT TRUE | Status aktif |
| `start_date` | TIMESTAMP | NULLABLE | Tanggal mulai tampil |
| `end_date` | TIMESTAMP | NULLABLE | Tanggal selesai tampil |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 15. Tabel: mst_store_settings (Pengaturan Toko)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `store_name` | VARCHAR | NOT NULL | Nama toko |
| `store_address` | TEXT | NULLABLE | Alamat toko |
| `store_latitude` | FLOAT | NOT NULL | Koordinat GPS toko |
| `store_longitude` | FLOAT | NOT NULL | Koordinat GPS toko |
| `max_delivery_radius` | FLOAT | DEFAULT 5 | Radius pengiriman maks (km) |
| `min_purchase_delivery` | FLOAT | DEFAULT 500000 | Min. pembelian untuk delivery (Rp) |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 16. Tabel: trx_distributors (Pembayaran Distributor)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `name` | VARCHAR | NOT NULL | Nama distributor |
| `transaction_date` | TIMESTAMP | NOT NULL | Tanggal transaksi |
| `amount` | DECIMAL | NOT NULL | Jumlah pembayaran |
| `note` | TEXT | NULLABLE | Catatan transaksi |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 17. Tabel: trx_expenses (Pengeluaran)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | UUID | PK, NOT NULL | Primary key |
| `name` | VARCHAR | NOT NULL | Nama pengeluaran |
| `quantity` | INT | DEFAULT 1 | Jumlah item |
| `unit_price` | DECIMAL | NOT NULL | Harga satuan |
| `total_price` | DECIMAL | NOT NULL | Total harga (qty × unit_price) |
| `transaction_date` | TIMESTAMP | NOT NULL | Tanggal transaksi |
| `note` | TEXT | NULLABLE | Catatan |
| `created_by` | VARCHAR | NOT NULL | ID pembuat |
| `updated_by` | VARCHAR | NULLABLE | ID pengubah |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu dibuat |
| `updated_at` | TIMESTAMP | AUTO UPDATE | Waktu diperbarui |

---

## 18. Tabel: mst_email_logs (Log Email)

| Kolom | Tipe Data | Constraint | Keterangan |
|-------|-----------|------------|-----------|
| `id` | VARCHAR | PK, NOT NULL | Primary key |
| `email` | VARCHAR | NOT NULL | Alamat email tujuan |
| `type` | VARCHAR | NOT NULL | Jenis email (verification, reset, dll) |
| `status` | VARCHAR | NOT NULL | Status pengiriman (success/failed) |
| `error` | TEXT | NULLABLE | Pesan error jika gagal |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Waktu pengiriman |

---

## Ringkasan Tabel

| No | Nama Tabel | Prefix | Jumlah Kolom | Keterangan |
|----|-----------|--------|-------------|-----------|
| 1 | mst_users | mst_ | 22 | Data pengguna |
| 2 | mst_user_addresses | mst_ | 11 | Alamat pengiriman pengguna |
| 3 | mst_products | mst_ | 22 | Katalog produk |
| 4 | mst_categories | mst_ | 7 | Kategori produk |
| 5 | mst_brands | mst_ | 8 | Brand produk |
| 6 | mst_bank_accounts | mst_ | 10 | Rekening bank toko |
| 7 | mst_media | mst_ | 7 | File media/gambar |
| 8 | mst_announcements | mst_ | 10 | Pengumuman |
| 9 | mst_store_settings | mst_ | 8 | Konfigurasi toko |
| 10 | mst_email_logs | mst_ | 6 | Log pengiriman email |
| 11 | trx_cart_items | trx_ | 7 | Item keranjang belanja |
| 12 | trx_orders | trx_ | 22 | Data pesanan |
| 13 | trx_order_items | trx_ | 14 | Detail item pesanan |
| 14 | trx_order_history | trx_ | 6 | Riwayat status pesanan |
| 15 | trx_payments | trx_ | 8 | Data pembayaran |
| 16 | trx_product_ratings | trx_ | 9 | Rating & ulasan produk |
| 17 | trx_distributors | trx_ | 9 | Pembayaran distributor |
| 18 | trx_expenses | trx_ | 10 | Pengeluaran toko |

**Total: 18 tabel** | **7 tabel master (mst_)** + **1 log** + **10 tabel transaksi (trx_)**
