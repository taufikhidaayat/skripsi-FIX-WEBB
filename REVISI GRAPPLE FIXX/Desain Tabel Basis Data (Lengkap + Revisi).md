# DESAIN TABEL BASIS DATA (LENGKAP + REVISI) — SISTEM E-COMMERCE

> *Catatan: Penomoran tabel pada dokumen ini menggunakan format 3.1 hingga 3.24. Sesuaikan dengan penomoran aktual pada naskah skripsi Anda.*
>
> *Diagram Relasi Antar Tabel (RAT) tersedia dalam dua bentuk: (1) kode Mermaid pada akhir dokumen ini, dan (2) berkas* **RAT - Relasi Antar Tabel (Lengkap + Revisi).drawio** *pada folder yang sama (serta sudah diperbarui pula pada* **semTA/RAT.drawio** *halaman "rat").*

---

Desain basis data merupakan salah satu komponen penting dalam pengembangan sistem karena menentukan bagaimana data disimpan, diorganisasi, dan diakses oleh sistem. Dalam penelitian ini, basis data digunakan untuk mendukung seluruh fungsionalitas sistem e-commerce yang mencakup pengelolaan data pengguna, katalog produk, transaksi pesanan, pembayaran, ulasan dan pelaporannya, retur barang, sistem poin loyalitas, daftar keinginan (*wishlist*), riwayat penelusuran, serta pengaturan operasional toko. Sistem ini menggunakan basis data PostgreSQL dengan total **24 tabel** yang terbagi menjadi dua kelompok: tabel master dengan awalan *mst_* untuk menyimpan data referensi, dan tabel transaksi dengan awalan *trx_* untuk menyimpan data operasional yang bersifat kronologis.

Setiap tabel menggunakan kolom *id* bertipe UUID sebagai *primary key* untuk menjamin keunikan global setiap rekaman. Kolom audit *created_by*, *updated_by*, *created_at*, dan *updated_at* digunakan secara konsisten pada sebagian besar tabel master untuk menelusuri jejak pembuatan dan perubahan data. Nilai uang disimpan menggunakan tipe DECIMAL(15,2) agar presisi perhitungan keuangan tetap terjaga.

---

## A. TABEL MASTER (mst_)

### a. Tabel *mst_users*

**Tabel 3.1 Struktur Tabel *mst_users***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pengguna |
| 2 | name | VARCHAR(255) | Nama lengkap pengguna |
| 3 | email | VARCHAR(255) | Alamat email, bersifat unik, digunakan untuk login |
| 4 | password | VARCHAR(255) | Kata sandi terenkripsi menggunakan bcrypt |
| 5 | role | VARCHAR(20) | Peran pengguna: USER atau ADMIN |
| 6 | address | TEXT | Alamat lengkap pengguna |
| 7 | birth_date | TIMESTAMP | Tanggal lahir pengguna |
| 8 | last_login_at | TIMESTAMP | Waktu terakhir pengguna melakukan login |
| 9 | phone | VARCHAR(20) | Nomor telepon pengguna |
| 10 | gender | VARCHAR(10) | Jenis kelamin: MALE, FEMALE, atau OTHER |
| 11 | language_preference | VARCHAR(10) | Preferensi bahasa antarmuka, default 'en' |
| 12 | profile_image_url | VARCHAR(255) | URL foto profil pengguna (nullable) |
| 13 | is_active | BOOLEAN | Status aktif akun, default TRUE |
| 14 | is_verified | BOOLEAN | Status verifikasi email, default FALSE |
| 15 | verification_token | VARCHAR(255) | Token untuk verifikasi email, bersifat unik (nullable) |
| 16 | verification_expires_at | TIMESTAMP | Waktu kadaluarsa token verifikasi (nullable) |
| 17 | reset_token | VARCHAR(255) | Token untuk reset kata sandi, bersifat unik (nullable) |
| 18 | reset_token_expires_at | TIMESTAMP | Waktu kadaluarsa token reset (nullable) |
| 19 | password_change_count | INTEGER | Jumlah pergantian kata sandi pada jendela waktu berjalan, default 0 |
| 20 | password_change_window_start | TIMESTAMP | Awal jendela waktu pembatasan ganti kata sandi (nullable) |
| 21 | latitude | FLOAT | Koordinat lintang lokasi pengguna (nullable) |
| 22 | longitude | FLOAT | Koordinat bujur lokasi pengguna (nullable) |
| 23 | points | INTEGER | Saldo poin loyalitas yang dimiliki pengguna, default 0 |
| 24 | created_at | TIMESTAMP | Waktu akun dibuat |
| 25 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_users* menyimpan seluruh data pengguna sistem, baik pelanggan maupun admin. Kolom *email* bersifat unik dan digunakan sebagai identitas login, sementara kolom *password* disimpan dalam bentuk terenkripsi menggunakan algoritma bcrypt demi keamanan. Kolom *role* menentukan hak akses: nilai USER memberikan akses sebagai pelanggan, sedangkan ADMIN memberikan akses penuh ke CMS. Kolom *is_verified*, *verification_token*, dan *verification_expires_at* digunakan dalam proses verifikasi email setelah registrasi, sementara *reset_token* dan *reset_token_expires_at* digunakan dalam alur lupa kata sandi. Kolom *password_change_count* dan *password_change_window_start* membatasi frekuensi pergantian kata sandi dalam rentang waktu tertentu untuk mencegah penyalahgunaan. Kolom *points* menyimpan saldo poin loyalitas pelanggan yang diperoleh dari aktivitas ulasan dan dapat ditukar saat pembayaran.

---

### b. Tabel *mst_user_addresses*

**Tabel 3.2 Struktur Tabel *mst_user_addresses***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik alamat |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | label | VARCHAR(100) | Label alamat, contoh: Rumah atau Kantor |
| 4 | recipient_name | VARCHAR(255) | Nama penerima di alamat ini |
| 5 | phone | VARCHAR(20) | Nomor telepon penerima |
| 6 | address | TEXT | Alamat lengkap gabungan |
| 7 | street | TEXT | Baris alamat jalan mentah (nullable) |
| 8 | detail | TEXT | Catatan/patokan tambahan alamat (nullable) |
| 9 | regency_id | VARCHAR(20) | ID kabupaten/kota wilayah DIY (nullable) |
| 10 | regency_name | VARCHAR(255) | Nama kabupaten/kota (nullable) |
| 11 | district_id | VARCHAR(20) | ID kecamatan (nullable) |
| 12 | district_name | VARCHAR(255) | Nama kecamatan (nullable) |
| 13 | village_id | VARCHAR(20) | ID kelurahan/desa (nullable) |
| 14 | village_name | VARCHAR(255) | Nama kelurahan/desa (nullable) |
| 15 | postal_code | VARCHAR(10) | Kode pos (nullable) |
| 16 | latitude | FLOAT | Koordinat lintang alamat |
| 17 | longitude | FLOAT | Koordinat bujur alamat |
| 18 | is_default | BOOLEAN | Penanda alamat utama, default FALSE |
| 19 | created_at | TIMESTAMP | Waktu data dibuat |
| 20 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_user_addresses* menyimpan daftar alamat pengiriman milik pelanggan; satu pengguna dapat memiliki lebih dari satu alamat. Kolom *user_id* menghubungkan setiap alamat dengan pemiliknya. Selain kolom *address* yang menyimpan alamat lengkap, sistem juga menyimpan komponen alamat terstruktur (*street*, *detail*, serta pasangan id/nama untuk *regency*, *district*, dan *village*) agar formulir pengubahan alamat dapat terisi otomatis dan wilayah dapat divalidasi terhadap cakupan layanan. Kolom *latitude* dan *longitude* menyimpan koordinat GPS yang digunakan untuk menghitung jarak pengiriman dari toko, sedangkan *is_default* menandai alamat utama saat checkout.

---

### c. Tabel *mst_products*

**Tabel 3.3 Struktur Tabel *mst_products***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik produk |
| 2 | name | VARCHAR(255) | Nama produk |
| 3 | description | TEXT | Deskripsi produk (nullable) |
| 4 | price | FLOAT | Harga jual reguler produk |
| 5 | discount_percentage | FLOAT | Persentase diskon (nullable) |
| 6 | discount_price | FLOAT | Harga setelah diskon (nullable) |
| 7 | bulk_discount_price | FLOAT | Harga grosir untuk pembelian banyak (nullable) |
| 8 | bulk_discount_enabled | BOOLEAN | Status aktif harga grosir, default TRUE |
| 9 | min_quantity_for_discount | INTEGER | Minimum kuantitas untuk harga grosir (nullable) |
| 10 | stock | INTEGER | Jumlah stok tersedia, default 0 |
| 11 | image_url | VARCHAR(255) | URL gambar utama produk (nullable) |
| 12 | unit | VARCHAR(50) | Satuan produk, contoh: pcs, pack, box |
| 13 | code | VARCHAR(100) | Kode produk, bersifat unik (nullable) |
| 14 | weight | FLOAT | Berat/isi produk (nullable) |
| 15 | weight_unit | VARCHAR(20) | Satuan berat/isi: Gram, Milliliter, Liter, Kilogram (nullable) |
| 16 | purchase_price | DECIMAL(15,2) | Harga beli/modal produk (nullable) |
| 17 | average_rating | FLOAT | Rata-rata nilai ulasan pelanggan, default 0 |
| 18 | rating_count | INTEGER | Total jumlah ulasan yang diterima, default 0 |
| 19 | category_id | UUID | Foreign key ke mst_categories (nullable) |
| 20 | brand_id | UUID | Foreign key ke mst_brands (nullable) |
| 21 | created_by | VARCHAR(255) | ID pengguna yang menambahkan produk |
| 22 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui (nullable) |
| 23 | created_at | TIMESTAMP | Waktu data dibuat |
| 24 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_products* menyimpan seluruh informasi produk yang tersedia di toko. Kolom *price* menyimpan harga jual reguler, sementara *discount_percentage* dan *discount_price* diisi apabila produk sedang diskon. Sistem mendukung harga grosir melalui *bulk_discount_price* dan *min_quantity_for_discount* yang dapat diaktifkan melalui *bulk_discount_enabled*. Kolom *purchase_price* menyimpan harga modal yang hanya dapat dilihat admin untuk kalkulasi margin. Kolom *average_rating* dan *rating_count* diperbarui otomatis setiap ada ulasan baru. Kolom *category_id* dan *brand_id* menghubungkan produk dengan kategori dan merek pada tabel master masing-masing. Kolom *weight* dan *weight_unit* menyimpan informasi isi/berat produk untuk keperluan tampilan, bukan untuk perhitungan ongkos kirim.

---

### d. Tabel *mst_categories*

**Tabel 3.4 Struktur Tabel *mst_categories***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik kategori |
| 2 | name | VARCHAR(255) | Nama kategori, bersifat unik |
| 3 | description | TEXT | Deskripsi kategori (nullable) |
| 4 | created_by | VARCHAR(255) | ID pengguna yang membuat kategori |
| 5 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui (nullable) |
| 6 | created_at | TIMESTAMP | Waktu data dibuat |
| 7 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_categories* menyimpan data kategori produk. Kolom *name* bersifat unik untuk mencegah duplikasi. Kategori digunakan untuk mengelompokkan produk sehingga pelanggan dapat menyaring dan menemukan produk dengan lebih mudah melalui beranda maupun halaman daftar produk. Kolom *created_by* dan *updated_by* mencatat admin pengelola untuk keperluan audit.

---

### e. Tabel *mst_brands*

**Tabel 3.5 Struktur Tabel *mst_brands***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik brand |
| 2 | name | VARCHAR(255) | Nama brand, bersifat unik |
| 3 | description | TEXT | Deskripsi brand (nullable) |
| 4 | logo_url | VARCHAR(255) | URL gambar logo brand (nullable) |
| 5 | created_by | VARCHAR(255) | ID pengguna yang membuat data brand |
| 6 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui (nullable) |
| 7 | created_at | TIMESTAMP | Waktu data dibuat |
| 8 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_brands* menyimpan data merek produk. Kolom *name* bersifat unik untuk menghindari duplikasi. Kolom *logo_url* menyimpan tautan logo merek yang ditampilkan pada seksi brand di beranda aplikasi pelanggan. Data brand juga digunakan sebagai kriteria filter pada halaman daftar produk.

---

### f. Tabel *mst_announcements*

**Tabel 3.6 Struktur Tabel *mst_announcements***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pengumuman |
| 2 | title | VARCHAR(255) | Judul pengumuman |
| 3 | content | TEXT | Isi teks pengumuman |
| 4 | is_active | BOOLEAN | Status aktif pengumuman, default TRUE |
| 5 | start_date | TIMESTAMP | Tanggal mulai ditampilkan (nullable) |
| 6 | end_date | TIMESTAMP | Tanggal berakhir ditampilkan (nullable) |
| 7 | created_by | VARCHAR(255) | ID admin yang membuat pengumuman |
| 8 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 9 | created_at | TIMESTAMP | Waktu data dibuat |
| 10 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_announcements* menyimpan pengumuman yang ditampilkan pada *announcement bar* di bagian atas beranda aplikasi pelanggan. Kolom *is_active* menentukan apakah pengumuman sedang aktif, sementara *start_date* dan *end_date* memungkinkan penjadwalan tampil otomatis. Pengumuman dikelola admin melalui halaman manajemen pengumuman di CMS.

---

### g. Tabel *mst_bank_accounts*

**Tabel 3.7 Struktur Tabel *mst_bank_accounts***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik metode pembayaran |
| 2 | bank_name | VARCHAR(100) | Nama bank, contoh: BCA, BRI, BNI (nullable) |
| 3 | bank_account_number | VARCHAR(100) | Nomor rekening bank (nullable) |
| 4 | account_holder | VARCHAR(255) | Nama pemilik rekening (nullable) |
| 5 | is_active | BOOLEAN | Status aktif metode pembayaran, default TRUE |
| 6 | qris_media_id | UUID | Foreign key ke mst_media untuk gambar QRIS (nullable) |
| 7 | created_by | VARCHAR(255) | ID admin yang menambahkan data |
| 8 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 9 | created_at | TIMESTAMP | Waktu data dibuat |
| 10 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_bank_accounts* menyimpan informasi metode pembayaran yang diterima toko, yaitu transfer bank dan QRIS. Untuk transfer bank, kolom *bank_name*, *bank_account_number*, dan *account_holder* berisi informasi rekening tujuan. Untuk QRIS, kolom *qris_media_id* menghubungkan rekaman ini ke gambar kode QR pada tabel *mst_media*. Kolom *is_active* menentukan ketersediaan metode saat checkout.

---

### h. Tabel *mst_media*

**Tabel 3.8 Struktur Tabel *mst_media***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik media |
| 2 | name | VARCHAR(255) | Nama atau judul media |
| 3 | media_type | VARCHAR(50) | Jenis media, contoh: banner, qris (nullable) |
| 4 | url | VARCHAR(255) | URL berkas media tersimpan di Cloudinary |
| 5 | description | TEXT | Deskripsi konten media (nullable) |
| 6 | sequence | INTEGER | Urutan tampil slide untuk banner, default 0 |
| 7 | link_type | VARCHAR(50) | Jenis tautan saat banner diklik (nullable) |
| 8 | link_value | VARCHAR(255) | Nilai tautan tujuan saat banner diklik (nullable) |
| 9 | created_by | VARCHAR(255) | ID admin yang mengunggah media (nullable) |
| 10 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 11 | created_at | TIMESTAMP | Waktu data dibuat |
| 12 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_media* berfungsi ganda sebagai penyimpan referensi berkas gambar sekaligus tabel manajemen banner. Kolom *url* menyimpan tautan berkas di Cloudinary. Kolom *media_type* membedakan penggunaan: nilai "banner" untuk slide pada beranda, dan jenis lain seperti "qris" untuk gambar yang terhubung ke *mst_bank_accounts*. Kolom *sequence* menentukan urutan slide, sementara *link_type* dan *link_value* menentukan aksi saat banner diklik.

---

### i. Tabel *mst_store_settings*

**Tabel 3.9 Struktur Tabel *mst_store_settings***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID konfigurasi toko |
| 2 | store_name | VARCHAR(255) | Nama toko |
| 3 | store_address | TEXT | Alamat lengkap toko (nullable) |
| 4 | store_latitude | FLOAT | Koordinat lintang lokasi toko |
| 5 | store_longitude | FLOAT | Koordinat bujur lokasi toko |
| 6 | max_delivery_radius | FLOAT | Radius pengiriman maksimum (km), default 5 |
| 7 | min_purchase_delivery | FLOAT | Minimum belanja untuk pengiriman (Rp), default 500000 |
| 8 | first_purchase_discount_enabled | BOOLEAN | Status aktif diskon pembelian pertama, default TRUE |
| 9 | first_purchase_discount_percent | FLOAT | Persentase diskon pembelian pertama, default 5 |
| 10 | created_at | TIMESTAMP | Waktu data dibuat |
| 11 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_store_settings* menyimpan konfigurasi operasional toko yang dapat diubah admin melalui halaman pengaturan toko. Kolom *store_latitude* dan *store_longitude* menjadi titik acuan perhitungan jarak ke alamat pelanggan. Kolom *max_delivery_radius* dan *min_purchase_delivery* mendefinisikan batasan layanan pengiriman; sistem menampilkan peringatan jika alamat di luar radius atau belanja di bawah minimum. Kolom *first_purchase_discount_enabled* dan *first_purchase_discount_percent* mengatur diskon pembelian pertama dengan nilai default 5%.

---

### j. Tabel *mst_email_logs*

**Tabel 3.10 Struktur Tabel *mst_email_logs***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | VARCHAR(255) | Primary key, ID log email |
| 2 | email | VARCHAR(255) | Alamat email tujuan pengiriman |
| 3 | type | VARCHAR(50) | Jenis email, contoh: verification, reset_password |
| 4 | status | VARCHAR(20) | Status pengiriman: success atau failed |
| 5 | error | TEXT | Pesan kesalahan apabila gagal (nullable) |
| 6 | created_at | TIMESTAMP | Waktu pengiriman email dicatat |

Tabel *mst_email_logs* mencatat riwayat seluruh pengiriman email otomatis oleh sistem. Kolom *type* mencatat jenis email (verifikasi akun, tautan reset kata sandi, dan sebagainya), sedangkan *status* mencatat keberhasilan pengiriman. Bila gagal, kolom *error* menyimpan pesan kesalahan untuk pemantauan dan *debugging*. Tabel ini berfungsi sebagai sarana audit aktivitas email sistem.

---

## B. TABEL TRANSAKSI (trx_)

### k. Tabel *trx_cart_items*

**Tabel 3.11 Struktur Tabel *trx_cart_items***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik item keranjang |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | quantity | INTEGER | Jumlah produk yang ditambahkan, default 1 |
| 5 | price_type | VARCHAR(20) | Tipe harga: REGULAR atau BULK, default REGULAR |
| 6 | created_at | TIMESTAMP | Waktu item ditambahkan ke keranjang |
| 7 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_cart_items* menyimpan produk yang ditambahkan ke keranjang oleh pelanggan; setiap baris mewakili satu jenis produk dalam keranjang satu pelanggan. Kolom *price_type* menentukan apakah item dihitung dengan harga reguler atau grosir, yang memengaruhi kalkulasi total di checkout. Data keranjang bersifat persisten sehingga tidak hilang saat aplikasi ditutup.

---

### l. Tabel *trx_orders*

**Tabel 3.12 Struktur Tabel *trx_orders***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID internal pesanan |
| 2 | order_id | VARCHAR(50) | ID pesanan yang ditampilkan ke pelanggan, bersifat unik |
| 3 | user_id | UUID | Foreign key ke mst_users |
| 4 | order_status | VARCHAR(30) | Status pesanan: PENDING, PAID, PROCESSING, READY_FOR_PICKUP, SHIPPED, ON_DELIVERY, DELIVERED, COMPLETED, CANCELLED |
| 5 | payment_status | VARCHAR(20) | Status pembayaran: UNPAID, PENDING, CONFIRMED, FAILED, CANCELLED, REJECTED |
| 6 | payment_method | VARCHAR(20) | Metode pembayaran: BANK_TRANSFER, QRIS, atau POS |
| 7 | order_type | VARCHAR(20) | Tipe pengambilan: PICKUP atau DELIVERY |
| 8 | total_price | DECIMAL(15,2) | Total harga yang harus dibayar |
| 9 | amount_paid | DECIMAL(15,2) | Jumlah yang sudah diterima, default 0 |
| 10 | first_purchase_discount | BOOLEAN | Penanda diskon pembelian pertama diterapkan, default FALSE |
| 11 | discount_percent | FLOAT | Persentase diskon yang diterapkan (nullable) |
| 12 | discount_amount | DECIMAL(15,2) | Nominal diskon yang dikurangkan dari total (nullable) |
| 13 | points_redeemed | INTEGER | Jumlah poin yang ditukar pada pesanan ini, default 0 |
| 14 | unique_code | INTEGER | Kode unik tiga digit untuk identifikasi pembayaran, default 0 |
| 15 | note | TEXT | Catatan pesanan dari pelanggan (nullable) |
| 16 | payment_method_update_count | INTEGER | Jumlah pergantian metode pembayaran, default 0 |
| 17 | delivery_address | TEXT | Alamat tujuan pengiriman (nullable) |
| 18 | delivery_phone | VARCHAR(20) | Nomor telepon penerima paket (nullable) |
| 19 | delivery_notes | TEXT | Catatan khusus untuk kurir (nullable) |
| 20 | delivery_latitude | FLOAT | Koordinat lintang tujuan pengiriman (nullable) |
| 21 | delivery_longitude | FLOAT | Koordinat bujur tujuan pengiriman (nullable) |
| 22 | delivery_distance | FLOAT | Jarak pengiriman dari toko (km) (nullable) |
| 23 | delivery_proof_url | VARCHAR(255) | URL foto bukti pengiriman (nullable) |
| 24 | delivered_at | TIMESTAMP | Waktu pesanan dinyatakan terkirim (nullable) |
| 25 | created_by | VARCHAR(255) | ID pengguna/admin yang membuat pesanan (nullable) |
| 26 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui (nullable) |
| 27 | created_at | TIMESTAMP | Waktu pesanan dibuat |
| 28 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_orders* merupakan tabel utama yang menyimpan seluruh transaksi pesanan. Kolom *order_id* adalah identifikasi pesanan yang ditampilkan ke pelanggan dalam format mudah dibaca. Kolom *order_status* mencerminkan tahapan proses pesanan dari PENDING hingga COMPLETED atau CANCELLED, bercabang menjadi alur PICKUP dan DELIVERY. Kolom *first_purchase_discount*, *discount_percent*, dan *discount_amount* menyimpan informasi diskon, sedangkan *points_redeemed* mencatat poin loyalitas yang ditukar. Kolom *unique_code* berisi kode unik yang ditambahkan pada nominal pembayaran untuk memudahkan identifikasi transaksi. Untuk pesanan DELIVERY, kolom berawalan *delivery_* menyimpan informasi alamat, jarak, dan bukti pengiriman. Kolom *payment_method_update_count* membatasi frekuensi pergantian metode pembayaran oleh pelanggan.

---

### m. Tabel *trx_order_items*

**Tabel 3.13 Struktur Tabel *trx_order_items***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik item pesanan |
| 2 | order_id | UUID | Foreign key ke trx_orders |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | quantity | INTEGER | Jumlah produk yang dipesan |
| 5 | price_type | VARCHAR(20) | Tipe harga yang digunakan: REGULAR atau BULK |
| 6 | price_at_order | DECIMAL(15,2) | Harga jual produk saat pesanan dibuat (nullable) |
| 7 | actual_price_at_order | DECIMAL(15,2) | Harga modal produk saat pesanan dibuat (nullable) |
| 8 | subtotal | DECIMAL(15,2) | Total harga item berdasarkan harga jual, default 0 |
| 9 | actual_subtotal | DECIMAL(15,2) | Total berdasarkan harga modal untuk kalkulasi laba (nullable) |
| 10 | product_name | VARCHAR(255) | Snapshot nama produk saat pesanan dibuat (nullable) |
| 11 | product_image_url | VARCHAR(255) | Snapshot URL gambar produk saat pesanan dibuat (nullable) |
| 12 | latest_purchase_price | DECIMAL(15,2) | Harga beli terbaru produk saat pesanan dibuat (nullable) |
| 13 | is_reviewed | BOOLEAN | Penanda item sudah diulas pelanggan, default FALSE |
| 14 | created_at | TIMESTAMP | Waktu data dibuat |
| 15 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_order_items* menyimpan rincian produk dari setiap pesanan; satu pesanan dapat memiliki banyak baris item. Kolom *price_at_order*, *product_name*, dan *product_image_url* menyimpan *snapshot* informasi produk saat pesanan dibuat agar riwayat tetap akurat meskipun data produk berubah. Kolom *actual_price_at_order* dan *actual_subtotal* berbasis harga modal untuk menghitung profitabilitas. Kolom *is_reviewed* menentukan visibilitas tombol ulasan pada halaman detail pesanan.

---

### n. Tabel *trx_order_histories*

**Tabel 3.14 Struktur Tabel *trx_order_histories***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik riwayat |
| 2 | order_id | UUID | Foreign key ke trx_orders |
| 3 | status | VARCHAR(30) | Nilai status pesanan saat perubahan terjadi |
| 4 | notes | TEXT | Catatan/keterangan perubahan status (nullable) |
| 5 | created_by | VARCHAR(255) | ID pengguna/admin yang melakukan perubahan (nullable) |
| 6 | changed_at | TIMESTAMP | Waktu perubahan status terjadi |

Tabel *trx_order_histories* mencatat riwayat perubahan status pesanan secara kronologis; setiap perubahan menambah satu baris baru. Kolom *status* menyimpan nilai status baru, *notes* menyimpan keterangan tambahan seperti alasan pembatalan, dan *created_by* mencatat pelaku perubahan. Data ini ditampilkan sebagai *timeline* riwayat status pada halaman detail pesanan.

---

### o. Tabel *trx_payments*

**Tabel 3.15 Struktur Tabel *trx_payments***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pembayaran |
| 2 | order_id | UUID | Foreign key ke trx_orders, bersifat unik |
| 3 | payment_status | VARCHAR(20) | Status pembayaran: UNPAID, PENDING, CONFIRMED, REJECTED, dan lainnya |
| 4 | payment_proof | VARCHAR(255) | URL foto bukti pembayaran (nullable) |
| 5 | transaction_id | VARCHAR(255) | ID transaksi referensi dari pelanggan (nullable) |
| 6 | paid_at | TIMESTAMP | Waktu pembayaran dikonfirmasi admin (nullable) |
| 7 | created_at | TIMESTAMP | Waktu data pembayaran dibuat |
| 8 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_payments* menyimpan informasi pembayaran setiap pesanan dengan hubungan satu-ke-satu terhadap *trx_orders*. Kolom *payment_status* mencerminkan alur verifikasi dari UNPAID, PENDING (saat bukti diunggah), hingga CONFIRMED atau REJECTED. Kolom *payment_proof* menyimpan tautan bukti transfer/QRIS yang diverifikasi admin melalui wizard verifikasi pesanan di CMS.

---

### p. Tabel *trx_product_ratings*

**Tabel 3.16 Struktur Tabel *trx_product_ratings***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik ulasan |
| 2 | product_id | UUID | Foreign key ke mst_products |
| 3 | user_id | UUID | Foreign key ke mst_users |
| 4 | order_item_id | UUID | Foreign key ke trx_order_items |
| 5 | rating | INTEGER | Nilai bintang, rentang 1 hingga 5 |
| 6 | comment | TEXT | Isi teks ulasan (nullable) |
| 7 | is_public | BOOLEAN | Status visibilitas ulasan ke publik, default TRUE |
| 8 | points_awarded | INTEGER | Jumlah poin yang diberikan atas ulasan ini, default 0 |
| 9 | edit_count | INTEGER | Jumlah kali ulasan diperbarui, default 0 |
| 10 | is_hidden | BOOLEAN | Penanda ulasan disembunyikan admin (moderasi), default FALSE |
| 11 | hidden_at | TIMESTAMP | Waktu ulasan disembunyikan (nullable) |
| 12 | hidden_by | UUID | ID admin yang menyembunyikan ulasan (nullable) |
| 13 | created_at | TIMESTAMP | Waktu ulasan dibuat |
| 14 | updated_at | TIMESTAMP | Waktu ulasan terakhir diperbarui (nullable) |

Tabel *trx_product_ratings* menyimpan ulasan dan penilaian bintang dari pelanggan terhadap produk yang telah dibeli. Kolom *order_item_id* memastikan ulasan hanya dapat diberikan terhadap produk yang benar-benar dibeli; kombinasi *order_item_id* dan *user_id* bersifat unik. Kolom *points_awarded* mencatat poin loyalitas yang diberikan atas ulasan, sedangkan *edit_count* membatasi jumlah pembaruan. Kolom *is_hidden*, *hidden_at*, dan *hidden_by* digunakan untuk moderasi ulasan oleh admin. Setiap ulasan baru atau pembaruan memicu pemutakhiran otomatis *average_rating* dan *rating_count* pada *mst_products*.

---

### q. Tabel *trx_review_reports*

**Tabel 3.17 Struktur Tabel *trx_review_reports***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik laporan |
| 2 | review_id | UUID | Foreign key ke trx_product_ratings (ulasan yang dilaporkan) |
| 3 | reporter_id | UUID | Foreign key ke mst_users (pelapor) |
| 4 | reason | VARCHAR(20) | Alasan laporan: SPAM, ABUSIVE, IRRELEVANT, MISLEADING, OTHER |
| 5 | note | TEXT | Keterangan tambahan dari pelapor (nullable) |
| 6 | created_at | TIMESTAMP | Waktu laporan dibuat |

Tabel *trx_review_reports* menyimpan laporan dari pelanggan terhadap ulasan yang dianggap melanggar. Kolom *review_id* merujuk ke ulasan yang dilaporkan dan *reporter_id* merujuk ke pelapor; kombinasi keduanya bersifat unik sehingga satu pengguna hanya dapat melaporkan satu ulasan sekali. Kolom *reason* mengklasifikasikan alasan pelaporan. Data ini ditindaklanjuti admin melalui halaman moderasi ulasan di CMS, yang dapat berujung pada penyembunyian ulasan (*is_hidden* pada *trx_product_ratings*).

---

### r. Tabel *trx_returns*

**Tabel 3.18 Struktur Tabel *trx_returns***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik retur |
| 2 | order_item_id | UUID | Foreign key ke trx_order_items |
| 3 | quantity | INTEGER | Jumlah barang yang diretur |
| 4 | reason | TEXT | Alasan retur |
| 5 | photo_url | VARCHAR(255) | URL foto bukti kondisi barang |
| 6 | refund_amount | DECIMAL(15,2) | Nominal pengembalian dana |
| 7 | admin_notes | TEXT | Catatan admin terkait retur (nullable) |
| 8 | resolution | VARCHAR(20) | Penyelesaian: REPLACEMENT atau REFUND (nullable) |
| 9 | replaced_from_distributor | BOOLEAN | Penanda penggantian dari distributor, default FALSE |
| 10 | replaced_at | TIMESTAMP | Waktu penggantian dilakukan (nullable) |
| 11 | replacement_notes | TEXT | Catatan penggantian barang (nullable) |
| 12 | replaced_by | VARCHAR(255) | ID admin yang memproses penggantian (nullable) |
| 13 | created_by | VARCHAR(255) | ID admin yang mencatat retur |
| 14 | created_at | TIMESTAMP | Waktu data dibuat |
| 15 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_returns* mencatat retur barang terhadap item pesanan tertentu. Kolom *order_item_id* menghubungkan retur dengan item pesanan yang diretur, sementara *reason* dan *photo_url* menyimpan alasan serta bukti kondisi barang. Kolom *refund_amount* mencatat nominal pengembalian, dan *resolution* menentukan bentuk penyelesaian (penggantian barang atau pengembalian dana). Kolom berawalan *replaced_* mencatat proses penggantian barang, termasuk apakah penggantian berasal dari distributor. Retur dikelola admin melalui halaman manajemen retur di CMS.

---

### s. Tabel *trx_point_transactions*

**Tabel 3.19 Struktur Tabel *trx_point_transactions***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik transaksi poin |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | order_id | UUID | Foreign key ke trx_orders (nullable) |
| 4 | amount | INTEGER | Jumlah poin (positif untuk perolehan, negatif untuk penukaran) |
| 5 | type | VARCHAR(20) | Jenis transaksi: EARN_REVIEW, REDEEM_ORDER, ADJUST |
| 6 | description | TEXT | Keterangan transaksi poin (nullable) |
| 7 | created_at | TIMESTAMP | Waktu transaksi poin dicatat |

Tabel *trx_point_transactions* mencatat seluruh mutasi poin loyalitas pelanggan sebagai buku besar (*ledger*). Kolom *amount* menyimpan jumlah poin, bernilai positif saat pelanggan memperoleh poin dari menulis ulasan (EARN_REVIEW) dan negatif saat poin ditukar pada pesanan (REDEEM_ORDER); nilai ADJUST digunakan untuk penyesuaian manual oleh admin. Kolom *order_id* menghubungkan transaksi penukaran dengan pesanan terkait. Akumulasi seluruh mutasi pada tabel ini konsisten dengan saldo *points* pada *mst_users*.

---

### t. Tabel *trx_wishlists*

**Tabel 3.20 Struktur Tabel *trx_wishlists***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik wishlist |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | created_at | TIMESTAMP | Waktu produk ditambahkan ke wishlist |

Tabel *trx_wishlists* menyimpan daftar keinginan (*wishlist*) pelanggan. Setiap baris menandai satu produk yang disimpan oleh satu pelanggan; kombinasi *user_id* dan *product_id* bersifat unik untuk mencegah duplikasi. Fitur ini memudahkan pelanggan menyimpan produk favorit untuk dibeli kemudian.

---

### u. Tabel *trx_product_views*

**Tabel 3.21 Struktur Tabel *trx_product_views***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik tampilan |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | viewed_at | TIMESTAMP | Waktu produk terakhir dilihat |

Tabel *trx_product_views* mencatat riwayat produk yang dilihat pelanggan. Kombinasi *user_id* dan *product_id* bersifat unik sehingga satu baris mewakili produk terakhir yang dilihat seorang pelanggan, dengan *viewed_at* diperbarui setiap kali produk dibuka kembali. Data ini dimanfaatkan untuk menampilkan rekomendasi serta riwayat penelusuran produk pada aplikasi pelanggan.

---

### v. Tabel *trx_search_queries*

**Tabel 3.22 Struktur Tabel *trx_search_queries***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik kueri pencarian |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | query | VARCHAR(255) | Kata kunci pencarian yang dimasukkan pelanggan |
| 4 | created_at | TIMESTAMP | Waktu pencarian dilakukan |

Tabel *trx_search_queries* menyimpan riwayat kata kunci pencarian pelanggan. Kombinasi *user_id* dan *query* bersifat unik agar satu kata kunci tidak tercatat berulang untuk pengguna yang sama. Data ini digunakan untuk menampilkan riwayat pencarian dan membantu pelanggan menemukan kembali produk yang pernah dicari.

---

### w. Tabel *trx_distributors*

**Tabel 3.23 Struktur Tabel *trx_distributors***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik transaksi distributor |
| 2 | name | VARCHAR(255) | Nama distributor |
| 3 | transaction_date | TIMESTAMP | Tanggal transaksi pembayaran dilakukan |
| 4 | amount | DECIMAL(15,2) | Nominal pembayaran kepada distributor |
| 5 | note | TEXT | Catatan tambahan terkait transaksi (nullable) |
| 6 | created_by | VARCHAR(255) | ID admin yang mencatat transaksi |
| 7 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 8 | created_at | TIMESTAMP | Waktu data dibuat |
| 9 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_distributors* mencatat riwayat pembayaran toko kepada distributor pemasok. Setiap baris mewakili satu transaksi dengan nominal pada kolom *amount* dan nama penerima pada *name*. Data ini digunakan admin untuk memantau pengeluaran kepada distributor dan ditampilkan dalam laporan statistik distribusi pembayaran pada dashboard CMS.

---

### x. Tabel *trx_expenses*

**Tabel 3.24 Struktur Tabel *trx_expenses***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pengeluaran |
| 2 | name | VARCHAR(255) | Nama atau keterangan pengeluaran |
| 3 | quantity | INTEGER | Jumlah item pengeluaran, default 1 |
| 4 | unit_price | DECIMAL(15,2) | Harga satuan item pengeluaran |
| 5 | total_price | DECIMAL(15,2) | Total harga pengeluaran (quantity × unit_price) |
| 6 | transaction_date | TIMESTAMP | Tanggal pengeluaran terjadi |
| 7 | note | TEXT | Catatan tambahan (nullable) |
| 8 | created_by | VARCHAR(255) | ID admin yang mencatat pengeluaran |
| 9 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 10 | created_at | TIMESTAMP | Waktu data dibuat |
| 11 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_expenses* mencatat pengeluaran operasional toko di luar pembayaran kepada distributor, seperti sewa, listrik, dan perlengkapan. Kolom *quantity* dan *unit_price* memungkinkan pencatatan berbasis item, sementara *total_price* menyimpan hasil perkaliannya. Data pengeluaran diperhitungkan dalam laporan keuangan dan statistik profitabilitas pada dashboard CMS.

---

## C. RELASI ANTAR TABEL (RAT)

Relasi antar tabel pada sistem ini menggambarkan keterhubungan logis antar entitas melalui mekanisme *foreign key*. Tabel *mst_users* dan *mst_products* berperan sebagai entitas pusat yang paling banyak dirujuk oleh tabel transaksi. Sebagian besar relasi bersifat satu-ke-banyak (*one-to-many*), kecuali relasi antara *trx_orders* dan *trx_payments* yang bersifat satu-ke-satu (*one-to-one*). Daftar relasi selengkapnya adalah sebagai berikut.

| No | Tabel Induk (1) | Tabel Anak (N) | Kardinalitas | Keterangan |
|----|-----------------|----------------|--------------|------------|
| 1 | mst_users | mst_user_addresses | 1 : N | Satu pengguna memiliki banyak alamat |
| 2 | mst_categories | mst_products | 1 : N | Satu kategori menaungi banyak produk |
| 3 | mst_brands | mst_products | 1 : N | Satu brand menaungi banyak produk |
| 4 | mst_media | mst_bank_accounts | 1 : N | Satu media (QRIS) dipakai metode pembayaran |
| 5 | mst_users | trx_cart_items | 1 : N | Satu pengguna memiliki banyak item keranjang |
| 6 | mst_products | trx_cart_items | 1 : N | Satu produk ada di banyak keranjang |
| 7 | mst_users | trx_orders | 1 : N | Satu pengguna membuat banyak pesanan |
| 8 | trx_orders | trx_order_items | 1 : N | Satu pesanan berisi banyak item |
| 9 | mst_products | trx_order_items | 1 : N | Satu produk muncul di banyak item pesanan |
| 10 | trx_orders | trx_order_histories | 1 : N | Satu pesanan memiliki banyak riwayat status |
| 11 | trx_orders | trx_payments | 1 : 1 | Satu pesanan memiliki satu pembayaran |
| 12 | mst_products | trx_product_ratings | 1 : N | Satu produk menerima banyak ulasan |
| 13 | mst_users | trx_product_ratings | 1 : N | Satu pengguna menulis banyak ulasan |
| 14 | trx_order_items | trx_product_ratings | 1 : 1 | Satu item pesanan menghasilkan satu ulasan |
| 15 | trx_product_ratings | trx_review_reports | 1 : N | Satu ulasan dapat dilaporkan banyak kali |
| 16 | mst_users | trx_review_reports | 1 : N | Satu pengguna membuat banyak laporan |
| 17 | trx_order_items | trx_returns | 1 : N | Satu item pesanan dapat diretur |
| 18 | mst_users | trx_point_transactions | 1 : N | Satu pengguna memiliki banyak mutasi poin |
| 19 | trx_orders | trx_point_transactions | 1 : N | Satu pesanan terkait mutasi poin penukaran |
| 20 | mst_users | trx_wishlists | 1 : N | Satu pengguna menyimpan banyak wishlist |
| 21 | mst_products | trx_wishlists | 1 : N | Satu produk disimpan di banyak wishlist |
| 22 | mst_users | trx_product_views | 1 : N | Satu pengguna melihat banyak produk |
| 23 | mst_products | trx_product_views | 1 : N | Satu produk dilihat banyak pengguna |
| 24 | mst_users | trx_search_queries | 1 : N | Satu pengguna memiliki banyak kueri pencarian |

> *Gambar X.XXX Relasi Antar Tabel (RAT)*
>
> *Catatan: Diagram RAT dalam format draw.io tersedia pada berkas* **RAT - Relasi Antar Tabel (Lengkap + Revisi).drawio** *(folder ini) dan pada* **semTA/RAT.drawio** *halaman "rat". Tata letak diagram disusun memanjang ke bawah (tiga kolom) agar tidak terlalu lebar dan tetap terbaca saat dicetak pada halaman potret. Kode Mermaid di bawah dapat disalin ke [draw.io](https://app.diagrams.net/) melalui menu Extras → Edit Diagram (format Mermaid) bila diperlukan.*

```mermaid
erDiagram
    mst_users ||--o{ mst_user_addresses : "memiliki"
    mst_categories ||--o{ mst_products : "mengkategorikan"
    mst_brands ||--o{ mst_products : "menjadi brand"
    mst_media ||--o{ mst_bank_accounts : "QRIS"

    mst_users ||--o{ trx_cart_items : "memiliki"
    mst_products ||--o{ trx_cart_items : "ada di"
    mst_users ||--o{ trx_orders : "membuat"

    trx_orders ||--|{ trx_order_items : "berisi"
    mst_products ||--o{ trx_order_items : "ada di"
    trx_orders ||--o{ trx_order_histories : "memiliki riwayat"
    trx_orders ||--o| trx_payments : "memiliki pembayaran"

    mst_products ||--o{ trx_product_ratings : "menerima"
    mst_users ||--o{ trx_product_ratings : "menulis"
    trx_order_items ||--o| trx_product_ratings : "menghasilkan"

    trx_product_ratings ||--o{ trx_review_reports : "dilaporkan"
    mst_users ||--o{ trx_review_reports : "melapor"
    trx_order_items ||--o{ trx_returns : "diretur"

    mst_users ||--o{ trx_point_transactions : "memperoleh"
    trx_orders ||--o{ trx_point_transactions : "terkait"

    mst_users ||--o{ trx_wishlists : "menyimpan"
    mst_products ||--o{ trx_wishlists : "disimpan"
    mst_users ||--o{ trx_product_views : "melihat"
    mst_products ||--o{ trx_product_views : "dilihat"
    mst_users ||--o{ trx_search_queries : "mencari"
```

---

*Dokumen ini disusun berdasarkan skema Prisma aktual (`prisma/schema.prisma`) yang merupakan sumber kebenaran struktur basis data sistem, mencakup seluruh 24 tabel (10 tabel master dan 14 tabel transaksi).*
