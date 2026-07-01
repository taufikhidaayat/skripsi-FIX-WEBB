# DESAIN TABEL BASIS DATA - SISTEM E-COMMERCE

> *Catatan: Nomor tabel pada dokumen ini dimulai dari 3.1 hingga 3.18. Sesuaikan dengan nomor aktual pada skripsi Anda.*

---

Desain basis data merupakan salah satu komponen penting dalam pengembangan sistem karena menentukan bagaimana data akan disimpan, diorganisasi, dan diakses dalam sistem. Dalam penelitian ini, basis data digunakan untuk mendukung fungsionalitas sistem e-commerce yang mencakup pengelolaan data pengguna, katalog produk, transaksi pesanan, pembayaran, serta pengaturan operasional toko. Sistem ini menggunakan basis data PostgreSQL dengan total 18 tabel yang terbagi menjadi tabel master dengan awalan *mst_* untuk data referensi dan tabel transaksi dengan awalan *trx_* untuk data operasional.

---

a. Tabel *mst_users*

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
| 15 | verification_token | VARCHAR(255) | Token untuk verifikasi email (nullable) |
| 16 | verification_expires_at | TIMESTAMP | Waktu kadaluarsa token verifikasi (nullable) |
| 17 | reset_token | VARCHAR(255) | Token untuk reset kata sandi (nullable) |
| 18 | reset_token_expires_at | TIMESTAMP | Waktu kadaluarsa token reset (nullable) |
| 19 | latitude | FLOAT | Koordinat lintang lokasi pengguna (nullable) |
| 20 | longitude | FLOAT | Koordinat bujur lokasi pengguna (nullable) |
| 21 | created_at | TIMESTAMP | Waktu akun dibuat |
| 22 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_users* digunakan untuk menyimpan seluruh data pengguna sistem, mencakup pelanggan maupun admin. Kolom *email* bersifat unik dan digunakan sebagai identitas login, sementara kolom *password* disimpan dalam bentuk terenkripsi menggunakan algoritma bcrypt demi keamanan. Kolom *role* menentukan hak akses pengguna: nilai USER memberikan akses sebagai pelanggan, sedangkan ADMIN memberikan akses penuh ke seluruh fitur CMS. Kolom *is_verified* dan *verification_token* digunakan dalam proses verifikasi email setelah registrasi, sementara kolom *reset_token* dan *reset_token_expires_at* digunakan dalam alur lupa kata sandi. Kolom *latitude* dan *longitude* menyimpan koordinat lokasi pengguna yang dapat dimanfaatkan untuk keperluan layanan berbasis lokasi.

---

b. Tabel *mst_user_addresses*

**Tabel 3.2 Struktur Tabel *mst_user_addresses***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik alamat |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | label | VARCHAR(100) | Label alamat, contoh: Rumah atau Kantor |
| 4 | recipient_name | VARCHAR(255) | Nama penerima di alamat ini |
| 5 | phone | VARCHAR(20) | Nomor telepon penerima |
| 6 | address | TEXT | Alamat lengkap |
| 7 | latitude | FLOAT | Koordinat lintang alamat |
| 8 | longitude | FLOAT | Koordinat bujur alamat |
| 9 | is_default | BOOLEAN | Penanda alamat utama, default FALSE |
| 10 | created_at | TIMESTAMP | Waktu data dibuat |
| 11 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_user_addresses* menyimpan daftar alamat pengiriman milik pelanggan. Setiap pengguna dapat memiliki lebih dari satu alamat tersimpan. Kolom *user_id* menghubungkan setiap alamat dengan pemiliknya di tabel *mst_users*. Kolom *label* digunakan sebagai nama alias untuk memudahkan pelanggan mengenali alamatnya. Kolom *recipient_name* dan *phone* menyimpan informasi penerima yang dapat berbeda dari data pemilik akun. Kolom *is_default* menandai alamat yang akan digunakan sebagai pilihan utama saat pelanggan melakukan pemesanan. Kolom *latitude* dan *longitude* menyimpan koordinat GPS alamat tersebut, yang digunakan oleh sistem untuk menghitung jarak pengiriman dari toko ke alamat pelanggan.

---

c. Tabel *mst_products*

**Tabel 3.3 Struktur Tabel *mst_products***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik produk |
| 2 | name | VARCHAR(255) | Nama produk |
| 3 | description | TEXT | Deskripsi produk (nullable) |
| 4 | price | FLOAT | Harga jual reguler produk |
| 5 | discount_percentage | FLOAT | Persentase diskon (nullable) |
| 6 | discount_price | FLOAT | Harga setelah diskon (nullable) |
| 7 | bulk_discount_price | FLOAT | Harga grosir untuk pembelian dalam jumlah banyak (nullable) |
| 8 | bulk_discount_enabled | BOOLEAN | Status aktif harga grosir, default TRUE |
| 9 | min_quantity_for_discount | INTEGER | Minimum kuantitas untuk mendapat harga grosir (nullable) |
| 10 | stock | INTEGER | Jumlah stok tersedia, default 0 |
| 11 | image_url | VARCHAR(255) | URL gambar utama produk (nullable) |
| 12 | unit | VARCHAR(50) | Satuan produk, contoh: pcs, pack, box |
| 13 | code | VARCHAR(100) | Kode produk, bersifat unik (nullable) |
| 14 | weight | FLOAT | Berat produk (nullable) |
| 15 | weight_unit | VARCHAR(20) | Satuan berat, contoh: kg, gram (nullable) |
| 16 | purchase_price | DECIMAL(15,2) | Harga beli atau modal produk (nullable) |
| 17 | average_rating | FLOAT | Rata-rata nilai ulasan pelanggan, default 0 |
| 18 | rating_count | INTEGER | Total jumlah ulasan yang diterima, default 0 |
| 19 | category_id | UUID | Foreign key ke mst_categories (nullable) |
| 20 | brand_id | UUID | Foreign key ke mst_brands (nullable) |
| 21 | created_by | VARCHAR(255) | ID pengguna yang menambahkan produk |
| 22 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui produk (nullable) |
| 23 | created_at | TIMESTAMP | Waktu data dibuat |
| 24 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_products* menyimpan seluruh informasi produk yang tersedia di toko. Kolom *price* menyimpan harga jual reguler, sementara kolom *discount_percentage* dan *discount_price* diisi apabila produk sedang dalam kondisi diskon. Sistem juga mendukung harga grosir melalui kolom *bulk_discount_price* dan *min_quantity_for_discount*, yang dapat diaktifkan atau dinonaktifkan melalui kolom *bulk_discount_enabled*. Kolom *purchase_price* menyimpan harga beli atau modal produk yang hanya dapat dilihat oleh admin untuk keperluan kalkulasi margin keuntungan. Kolom *average_rating* dan *rating_count* diperbarui secara otomatis setiap kali terdapat ulasan baru dari pelanggan. Kolom *category_id* dan *brand_id* menghubungkan produk dengan data kategori dan brand yang tersimpan pada tabel master masing-masing.

---

d. Tabel *mst_categories*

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

Tabel *mst_categories* menyimpan data kategori produk yang tersedia di toko. Kolom *name* bersifat unik untuk memastikan tidak terdapat duplikasi nama kategori dalam sistem. Kategori digunakan untuk mengelompokkan produk sehingga pelanggan dapat menyaring dan menemukan produk yang diinginkan dengan lebih mudah melalui halaman beranda maupun halaman daftar produk. Kolom *created_by* dan *updated_by* mencatat ID admin yang mengelola data kategori untuk keperluan audit.

---

e. Tabel *mst_brands*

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

Tabel *mst_brands* menyimpan data merek produk yang tersedia di toko. Kolom *name* bersifat unik untuk menghindari duplikasi data merek. Kolom *logo_url* menyimpan tautan gambar logo merek yang ditampilkan pada seksi brand di halaman beranda aplikasi pelanggan. Data brand digunakan sebagai salah satu kriteria filter pada halaman daftar produk sehingga pelanggan dapat menyaring produk berdasarkan merek tertentu.

---

f. Tabel *mst_announcements*

**Tabel 3.6 Struktur Tabel *mst_announcements***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pengumuman |
| 2 | title | VARCHAR(255) | Judul pengumuman |
| 3 | content | TEXT | Isi teks pengumuman |
| 4 | is_active | BOOLEAN | Status aktif pengumuman, default TRUE |
| 5 | start_date | TIMESTAMP | Tanggal mulai pengumuman ditampilkan (nullable) |
| 6 | end_date | TIMESTAMP | Tanggal berakhirnya pengumuman (nullable) |
| 7 | created_by | VARCHAR(255) | ID admin yang membuat pengumuman |
| 8 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 9 | created_at | TIMESTAMP | Waktu data dibuat |
| 10 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_announcements* menyimpan data pengumuman yang ditampilkan pada bagian announcement bar di paling atas halaman beranda aplikasi pelanggan. Kolom *is_active* menentukan apakah pengumuman tersebut sedang aktif ditampilkan kepada pelanggan. Kolom *start_date* dan *end_date* memungkinkan admin untuk menjadwalkan kapan suatu pengumuman mulai dan berhenti ditampilkan secara otomatis. Admin dapat mengelola seluruh pengumuman melalui halaman manajemen pengumuman pada aplikasi CMS.

---

g. Tabel *mst_bank_accounts*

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

Tabel *mst_bank_accounts* menyimpan informasi metode pembayaran yang diterima oleh toko, yaitu transfer bank dan QRIS. Untuk metode transfer bank, kolom *bank_name*, *bank_account_number*, dan *account_holder* diisi dengan informasi rekening tujuan yang akan ditampilkan kepada pelanggan saat melakukan pembayaran. Untuk metode QRIS, kolom *qris_media_id* menghubungkan rekaman ini ke gambar kode QR yang tersimpan di tabel *mst_media*. Kolom *is_active* menentukan apakah metode pembayaran ini tersedia untuk dipilih oleh pelanggan saat melakukan checkout.

---

h. Tabel *mst_media*

**Tabel 3.8 Struktur Tabel *mst_media***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik media |
| 2 | name | VARCHAR(255) | Nama atau judul media |
| 3 | media_type | VARCHAR(50) | Jenis media, contoh: banner, qris (nullable) |
| 4 | url | VARCHAR(255) | URL berkas media yang tersimpan di Cloudinary |
| 5 | description | TEXT | Deskripsi konten media (nullable) |
| 6 | sequence | INTEGER | Urutan tampil slide untuk media jenis banner, default 0 |
| 7 | link_type | VARCHAR(50) | Jenis tautan saat banner diklik (nullable) |
| 8 | link_value | VARCHAR(255) | Nilai tautan tujuan saat banner diklik (nullable) |
| 9 | created_by | VARCHAR(255) | ID admin yang mengunggah media (nullable) |
| 10 | updated_by | VARCHAR(255) | ID admin yang terakhir memperbarui (nullable) |
| 11 | created_at | TIMESTAMP | Waktu data dibuat |
| 12 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_media* berfungsi ganda sebagai tabel penyimpan referensi berkas gambar sekaligus tabel manajemen banner. Kolom *url* menyimpan tautan berkas gambar yang diunggah ke layanan penyimpanan cloud Cloudinary. Kolom *media_type* membedakan jenis penggunaan media: nilai "banner" mengindikasikan bahwa media ini digunakan sebagai slide banner pada halaman beranda aplikasi pelanggan, sementara jenis lain seperti "qris" digunakan untuk gambar kode QRIS yang terhubung ke tabel *mst_bank_accounts*. Kolom *sequence* menentukan urutan tampil setiap slide banner. Kolom *link_type* dan *link_value* digunakan untuk menentukan aksi yang terjadi saat pelanggan mengklik banner tertentu, misalnya menuju halaman kategori atau produk tertentu.

---

i. Tabel *mst_store_settings*

**Tabel 3.9 Struktur Tabel *mst_store_settings***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID konfigurasi toko |
| 2 | store_name | VARCHAR(255) | Nama toko |
| 3 | store_address | TEXT | Alamat lengkap toko (nullable) |
| 4 | store_latitude | FLOAT | Koordinat lintang lokasi toko |
| 5 | store_longitude | FLOAT | Koordinat bujur lokasi toko |
| 6 | max_delivery_radius | FLOAT | Jarak pengiriman maksimum dalam kilometer, default 5 |
| 7 | min_purchase_delivery | FLOAT | Minimum total belanja untuk layanan pengiriman (Rp), default 500000 |
| 8 | first_purchase_discount_enabled | BOOLEAN | Status aktif fitur diskon pembelian pertama, default TRUE |
| 9 | first_purchase_discount_percent | FLOAT | Persentase diskon untuk pembelian pertama, default 5 |
| 10 | created_at | TIMESTAMP | Waktu data dibuat |
| 11 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *mst_store_settings* menyimpan konfigurasi operasional toko yang dapat diubah oleh admin melalui halaman pengaturan toko pada aplikasi CMS. Kolom *store_latitude* dan *store_longitude* menyimpan koordinat GPS lokasi toko yang digunakan sebagai titik acuan dalam menghitung jarak ke alamat pengiriman pelanggan. Kolom *max_delivery_radius* dan *min_purchase_delivery* mendefinisikan batasan layanan pengiriman; sistem akan menampilkan peringatan kepada pelanggan apabila alamat tujuan berada di luar radius maksimum atau total belanja berada di bawah jumlah minimum yang ditetapkan. Kolom *first_purchase_discount_enabled* dan *first_purchase_discount_percent* mengatur fitur diskon khusus bagi pelanggan yang melakukan pembelian pertama kali, dengan nilai default diskon sebesar 5%.

---

j. Tabel *mst_email_logs*

**Tabel 3.10 Struktur Tabel *mst_email_logs***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | VARCHAR(255) | Primary key, ID log email |
| 2 | email | VARCHAR(255) | Alamat email tujuan pengiriman |
| 3 | type | VARCHAR(50) | Jenis email yang dikirim, contoh: verification, reset_password |
| 4 | status | VARCHAR(20) | Status pengiriman: success atau failed |
| 5 | error | TEXT | Pesan kesalahan apabila pengiriman gagal (nullable) |
| 6 | created_at | TIMESTAMP | Waktu pengiriman email dicatat |

Tabel *mst_email_logs* mencatat riwayat seluruh pengiriman email yang dilakukan oleh sistem secara otomatis. Kolom *type* mencatat jenis email yang dikirimkan, antara lain email verifikasi akun setelah registrasi (*verification*) dan email tautan reset kata sandi (*reset_password*). Kolom *status* mencatat apakah pengiriman berhasil (*success*) atau gagal (*failed*). Apabila pengiriman mengalami kegagalan, kolom *error* menyimpan pesan kesalahan untuk keperluan pemantauan dan *debugging* sistem. Tabel ini berfungsi sebagai sarana audit terhadap seluruh aktivitas pengiriman email yang dilakukan oleh sistem.

---

k. Tabel *trx_cart_items*

**Tabel 3.11 Struktur Tabel *trx_cart_items***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik item keranjang |
| 2 | user_id | UUID | Foreign key ke mst_users |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | quantity | INTEGER | Jumlah produk yang ditambahkan, default 1 |
| 5 | price_type | VARCHAR(20) | Tipe harga yang berlaku: REGULAR atau BULK, default REGULAR |
| 6 | created_at | TIMESTAMP | Waktu item ditambahkan ke keranjang |
| 7 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_cart_items* menyimpan data produk yang telah ditambahkan ke keranjang belanja oleh pelanggan. Setiap baris mewakili satu jenis produk dalam keranjang milik satu pelanggan. Kolom *user_id* menghubungkan item dengan pemilik keranjang, sementara kolom *product_id* merujuk ke produk yang ditambahkan. Kolom *price_type* menentukan apakah item tersebut dihitung dengan harga reguler (REGULAR) atau harga grosir (BULK), yang berpengaruh pada kalkulasi total harga di halaman checkout. Data keranjang bersifat persisten sehingga tidak hilang saat pelanggan menutup aplikasi.

---

l. Tabel *trx_orders*

**Tabel 3.12 Struktur Tabel *trx_orders***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID internal pesanan |
| 2 | order_id | VARCHAR(50) | ID pesanan yang ditampilkan kepada pelanggan, bersifat unik |
| 3 | user_id | UUID | Foreign key ke mst_users |
| 4 | order_status | VARCHAR(30) | Status pesanan: PENDING, PROCESSING, COMPLETED, CANCELLED, dan lainnya |
| 5 | payment_status | VARCHAR(20) | Status pembayaran: UNPAID, CONFIRMED, REJECTED, dan lainnya |
| 6 | payment_method | VARCHAR(20) | Metode pembayaran: BANK_TRANSFER, QRIS, atau COD |
| 7 | order_type | VARCHAR(20) | Tipe pengambilan: PICKUP atau DELIVERY |
| 8 | total_price | DECIMAL(15,2) | Total harga yang harus dibayar |
| 9 | amount_paid | DECIMAL(15,2) | Jumlah yang sudah diterima, default 0 |
| 10 | first_purchase_discount | BOOLEAN | Penanda apakah diskon pembelian pertama diterapkan, default FALSE |
| 11 | discount_percent | FLOAT | Persentase diskon yang diterapkan pada pesanan ini (nullable) |
| 12 | discount_amount | DECIMAL(15,2) | Nominal diskon yang dikurangkan dari total (nullable) |
| 13 | note | TEXT | Catatan pesanan dari pelanggan (nullable) |
| 14 | payment_method_update_count | INTEGER | Jumlah pergantian metode pembayaran, default 0 |
| 15 | delivery_address | TEXT | Alamat tujuan pengiriman (nullable) |
| 16 | delivery_phone | VARCHAR(20) | Nomor telepon penerima paket (nullable) |
| 17 | delivery_notes | TEXT | Catatan khusus untuk kurir pengiriman (nullable) |
| 18 | delivery_latitude | FLOAT | Koordinat lintang tujuan pengiriman (nullable) |
| 19 | delivery_longitude | FLOAT | Koordinat bujur tujuan pengiriman (nullable) |
| 20 | delivery_distance | FLOAT | Jarak pengiriman dari toko dalam kilometer (nullable) |
| 21 | delivery_proof_url | VARCHAR(255) | URL foto bukti pengiriman yang diunggah admin (nullable) |
| 22 | delivered_at | TIMESTAMP | Waktu pesanan dinyatakan telah terkirim (nullable) |
| 23 | created_by | VARCHAR(255) | ID pengguna atau admin yang membuat pesanan (nullable) |
| 24 | updated_by | VARCHAR(255) | ID pengguna yang terakhir memperbarui pesanan (nullable) |
| 25 | created_at | TIMESTAMP | Waktu pesanan dibuat |
| 26 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_orders* merupakan tabel utama yang menyimpan data seluruh transaksi pesanan pada sistem. Kolom *order_id* merupakan identifikasi pesanan yang ditampilkan kepada pelanggan dalam format yang mudah dibaca. Kolom *order_status* mencerminkan tahapan proses pesanan yang dimulai dari PENDING saat menunggu pembayaran, PROCESSING saat pesanan sedang dipersiapkan, READY_FOR_PICKUP atau ON_DELIVERY tergantung tipe pengambilan, DELIVERED saat paket telah diterima, COMPLETED saat pesanan dinyatakan selesai, hingga CANCELLED apabila pesanan dibatalkan. Kolom *first_purchase_discount*, *discount_percent*, dan *discount_amount* menyimpan informasi diskon pembelian pertama yang mungkin diterapkan. Untuk pesanan dengan tipe DELIVERY, kolom-kolom dengan awalan *delivery_* menyimpan informasi alamat tujuan, jarak tempuh, serta bukti pengiriman. Kolom *payment_method_update_count* mencatat frekuensi pergantian metode pembayaran oleh pelanggan, yang dibatasi sistem maksimal tiga kali dengan jeda waktu antar pergantian.

---

m. Tabel *trx_order_items*

**Tabel 3.13 Struktur Tabel *trx_order_items***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik item pesanan |
| 2 | order_id | UUID | Foreign key ke trx_orders |
| 3 | product_id | UUID | Foreign key ke mst_products |
| 4 | quantity | INTEGER | Jumlah produk yang dipesan |
| 5 | price_type | VARCHAR(20) | Tipe harga yang digunakan: REGULAR atau BULK |
| 6 | price_at_order | DECIMAL(15,2) | Harga jual produk pada saat pesanan dibuat (nullable) |
| 7 | actual_price_at_order | DECIMAL(15,2) | Harga beli produk pada saat pesanan dibuat (nullable) |
| 8 | subtotal | DECIMAL(15,2) | Total harga item berdasarkan harga jual, default 0 |
| 9 | actual_subtotal | DECIMAL(15,2) | Total berdasarkan harga modal untuk kalkulasi laba (nullable) |
| 10 | product_name | VARCHAR(255) | Snapshot nama produk saat pesanan dibuat (nullable) |
| 11 | product_image_url | VARCHAR(255) | Snapshot URL gambar produk saat pesanan dibuat (nullable) |
| 12 | latest_purchase_price | DECIMAL(15,2) | Harga beli produk terbaru saat pesanan dibuat (nullable) |
| 13 | is_reviewed | BOOLEAN | Penanda apakah item ini sudah diulas oleh pelanggan, default FALSE |
| 14 | created_at | TIMESTAMP | Waktu data dibuat |
| 15 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_order_items* menyimpan rincian produk dari setiap pesanan. Satu pesanan dapat memiliki lebih dari satu baris item, di mana setiap baris mewakili satu jenis produk yang dipesan. Kolom *price_at_order* dan *product_name* menyimpan snapshot informasi produk pada saat pesanan dibuat untuk memastikan riwayat pesanan tetap akurat meskipun harga atau nama produk berubah di kemudian hari. Kolom *actual_price_at_order* dan *actual_subtotal* menyimpan data berbasis harga modal yang digunakan oleh admin untuk menghitung profitabilitas setiap transaksi. Kolom *is_reviewed* menandai apakah pelanggan telah memberikan ulasan terhadap produk pada item tersebut, yang menentukan visibilitas tombol ulasan pada halaman detail pesanan.

---

n. Tabel *trx_order_histories*

**Tabel 3.14 Struktur Tabel *trx_order_histories***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik riwayat |
| 2 | order_id | UUID | Foreign key ke trx_orders |
| 3 | status | VARCHAR(30) | Nilai status pesanan pada saat perubahan ini terjadi |
| 4 | notes | TEXT | Catatan atau keterangan perubahan status (nullable) |
| 5 | created_by | VARCHAR(255) | ID pengguna atau admin yang melakukan perubahan status (nullable) |
| 6 | changed_at | TIMESTAMP | Waktu perubahan status terjadi |

Tabel *trx_order_histories* mencatat seluruh riwayat perubahan status pesanan secara kronologis. Setiap kali status pesanan berubah, satu baris baru ditambahkan ke tabel ini. Kolom *status* menyimpan nilai status baru yang berlaku setelah perubahan terjadi. Kolom *notes* dapat digunakan untuk menyimpan keterangan tambahan terkait perubahan tersebut, seperti alasan pembatalan pesanan. Kolom *created_by* mencatat identitas pelaku perubahan status, baik pelanggan maupun admin. Data dari tabel ini ditampilkan sebagai timeline riwayat status pada halaman detail pesanan di aplikasi pelanggan, diurutkan dari perubahan yang paling terbaru.

---

o. Tabel *trx_payments*

**Tabel 3.15 Struktur Tabel *trx_payments***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik pembayaran |
| 2 | order_id | UUID | Foreign key ke trx_orders, bersifat unik |
| 3 | payment_status | VARCHAR(20) | Status pembayaran: UNPAID, PENDING, CONFIRMED, REJECTED, dan lainnya |
| 4 | payment_proof | VARCHAR(255) | URL foto bukti pembayaran yang diunggah pelanggan (nullable) |
| 5 | transaction_id | VARCHAR(255) | ID transaksi yang disertakan pelanggan sebagai referensi (nullable) |
| 6 | paid_at | TIMESTAMP | Waktu pembayaran dikonfirmasi oleh admin (nullable) |
| 7 | created_at | TIMESTAMP | Waktu data pembayaran dibuat |
| 8 | updated_at | TIMESTAMP | Waktu data terakhir diperbarui |

Tabel *trx_payments* menyimpan informasi pembayaran untuk setiap pesanan. Hubungan antara tabel ini dengan tabel *trx_orders* bersifat satu-ke-satu, artinya satu pesanan hanya memiliki satu rekaman pembayaran. Kolom *payment_status* mencerminkan alur verifikasi pembayaran yang dimulai dari UNPAID saat pesanan baru dibuat, berubah menjadi PENDING saat pelanggan mengunggah bukti pembayaran, kemudian CONFIRMED apabila admin memverifikasi keabsahan pembayaran atau REJECTED apabila bukti ditolak. Kolom *payment_proof* menyimpan tautan gambar bukti transfer atau bukti pembayaran QRIS yang diunggah oleh pelanggan untuk diverifikasi oleh admin melalui wizard verifikasi pesanan pada aplikasi CMS.

---

p. Tabel *trx_product_ratings*

**Tabel 3.16 Struktur Tabel *trx_product_ratings***

| No | Nama | Tipe | Keterangan |
|----|------|------|------------|
| 1 | id | UUID | Primary key, ID unik ulasan |
| 2 | product_id | UUID | Foreign key ke mst_products |
| 3 | user_id | UUID | Foreign key ke mst_users |
| 4 | order_item_id | UUID | Foreign key ke trx_order_items |
| 5 | rating | INTEGER | Nilai bintang yang diberikan, rentang 1 hingga 5 |
| 6 | comment | TEXT | Isi teks ulasan dari pelanggan (nullable) |
| 7 | is_public | BOOLEAN | Status visibilitas ulasan kepada publik, default TRUE |
| 8 | created_at | TIMESTAMP | Waktu ulasan dibuat |
| 9 | updated_at | TIMESTAMP | Waktu ulasan terakhir diperbarui (nullable) |

Tabel *trx_product_ratings* menyimpan ulasan dan penilaian bintang yang diberikan pelanggan terhadap produk yang telah mereka beli. Kolom *order_item_id* memastikan bahwa ulasan hanya dapat diberikan terhadap produk yang benar-benar telah dibeli dan pesanannya berstatus selesai. Kombinasi kolom *order_item_id* dan *user_id* bersifat unik, yang berarti satu pelanggan hanya dapat memberikan satu ulasan untuk setiap item pembelian namun tetap dapat memperbaruinya. Kolom *is_public* menentukan apakah ulasan ditampilkan secara publik di halaman detail produk. Setiap kali terdapat ulasan baru atau pembaruan ulasan, nilai pada kolom *average_rating* dan *rating_count* di tabel *mst_products* akan diperbarui secara otomatis untuk mencerminkan kondisi terkini.

---

q. Tabel *trx_distributors*

**Tabel 3.17 Struktur Tabel *trx_distributors***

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

Tabel *trx_distributors* mencatat riwayat pembayaran yang dilakukan oleh toko kepada distributor pemasok produk. Setiap baris mewakili satu transaksi pembayaran dengan nilai nominal yang tersimpan pada kolom *amount*. Kolom *name* menyimpan nama distributor yang menerima pembayaran. Data ini digunakan oleh admin untuk memantau pengeluaran toko kepada distributor dan ditampilkan sebagai bagian dari laporan statistik distribusi pembayaran per distributor pada halaman dashboard aplikasi CMS.

---

r. Tabel *trx_expenses*

**Tabel 3.18 Struktur Tabel *trx_expenses***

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

Tabel *trx_expenses* mencatat seluruh pengeluaran operasional toko di luar pembayaran kepada distributor. Pengeluaran dapat mencakup berbagai kebutuhan operasional toko seperti biaya sewa, listrik, perlengkapan, dan lain sebagainya. Kolom *quantity* dan *unit_price* memungkinkan pencatatan pengeluaran berbasis item, sementara kolom *total_price* menyimpan hasil perkalian keduanya. Data pengeluaran ini digunakan oleh admin untuk memantau arus kas toko dan diperhitungkan dalam laporan keuangan serta statistik profitabilitas pada halaman dashboard aplikasi CMS.

---

## Relasi Antar Tabel (RAT)

> *Gambar X.XXX Relasi Antar Tabel (RAT)*
>
> *Catatan: Salin kode Mermaid di bawah ini ke [draw.io](https://app.diagrams.net/) → Extras → Edit Diagram → pilih format Mermaid, lalu paste.*

```mermaid
erDiagram
    mst_users {
        UUID id PK
        VARCHAR name
        VARCHAR email
        VARCHAR password
        VARCHAR role
        TEXT address
        TIMESTAMP birth_date
        TIMESTAMP last_login_at
        VARCHAR phone
        VARCHAR gender
        VARCHAR language_preference
        VARCHAR profile_image_url
        BOOLEAN is_active
        BOOLEAN is_verified
        VARCHAR verification_token
        TIMESTAMP verification_expires_at
        VARCHAR reset_token
        TIMESTAMP reset_token_expires_at
        FLOAT latitude
        FLOAT longitude
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_user_addresses {
        UUID id PK
        UUID user_id FK
        VARCHAR label
        VARCHAR recipient_name
        VARCHAR phone
        TEXT address
        FLOAT latitude
        FLOAT longitude
        BOOLEAN is_default
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_products {
        UUID id PK
        VARCHAR name
        TEXT description
        FLOAT price
        FLOAT discount_percentage
        FLOAT discount_price
        FLOAT bulk_discount_price
        BOOLEAN bulk_discount_enabled
        INTEGER min_quantity_for_discount
        INTEGER stock
        VARCHAR image_url
        VARCHAR unit
        VARCHAR code
        FLOAT weight
        VARCHAR weight_unit
        DECIMAL purchase_price
        FLOAT average_rating
        INTEGER rating_count
        UUID category_id FK
        UUID brand_id FK
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_categories {
        UUID id PK
        VARCHAR name
        TEXT description
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_brands {
        UUID id PK
        VARCHAR name
        TEXT description
        VARCHAR logo_url
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_announcements {
        UUID id PK
        VARCHAR title
        TEXT content
        BOOLEAN is_active
        TIMESTAMP start_date
        TIMESTAMP end_date
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_bank_accounts {
        UUID id PK
        VARCHAR bank_name
        VARCHAR bank_account_number
        VARCHAR account_holder
        BOOLEAN is_active
        UUID qris_media_id FK
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_media {
        UUID id PK
        VARCHAR name
        VARCHAR media_type
        VARCHAR url
        TEXT description
        INTEGER sequence
        VARCHAR link_type
        VARCHAR link_value
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_store_settings {
        UUID id PK
        VARCHAR store_name
        TEXT store_address
        FLOAT store_latitude
        FLOAT store_longitude
        FLOAT max_delivery_radius
        FLOAT min_purchase_delivery
        BOOLEAN first_purchase_discount_enabled
        FLOAT first_purchase_discount_percent
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    mst_email_logs {
        VARCHAR id PK
        VARCHAR email
        VARCHAR type
        VARCHAR status
        TEXT error
        TIMESTAMP created_at
    }

    trx_cart_items {
        UUID id PK
        UUID user_id FK
        UUID product_id FK
        INTEGER quantity
        VARCHAR price_type
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_orders {
        UUID id PK
        VARCHAR order_id
        UUID user_id FK
        VARCHAR order_status
        VARCHAR payment_status
        VARCHAR payment_method
        VARCHAR order_type
        DECIMAL total_price
        DECIMAL amount_paid
        BOOLEAN first_purchase_discount
        FLOAT discount_percent
        DECIMAL discount_amount
        TEXT note
        INTEGER payment_method_update_count
        TEXT delivery_address
        VARCHAR delivery_phone
        TEXT delivery_notes
        FLOAT delivery_latitude
        FLOAT delivery_longitude
        FLOAT delivery_distance
        VARCHAR delivery_proof_url
        TIMESTAMP delivered_at
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_order_items {
        UUID id PK
        UUID order_id FK
        UUID product_id FK
        INTEGER quantity
        VARCHAR price_type
        DECIMAL price_at_order
        DECIMAL actual_price_at_order
        DECIMAL subtotal
        DECIMAL actual_subtotal
        VARCHAR product_name
        VARCHAR product_image_url
        DECIMAL latest_purchase_price
        BOOLEAN is_reviewed
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_order_histories {
        UUID id PK
        UUID order_id FK
        VARCHAR status
        TEXT notes
        VARCHAR created_by
        TIMESTAMP changed_at
    }

    trx_payments {
        UUID id PK
        UUID order_id FK
        VARCHAR payment_status
        VARCHAR payment_proof
        VARCHAR transaction_id
        TIMESTAMP paid_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_product_ratings {
        UUID id PK
        UUID product_id FK
        UUID user_id FK
        UUID order_item_id FK
        INTEGER rating
        TEXT comment
        BOOLEAN is_public
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_distributors {
        UUID id PK
        VARCHAR name
        TIMESTAMP transaction_date
        DECIMAL amount
        TEXT note
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    trx_expenses {
        UUID id PK
        VARCHAR name
        INTEGER quantity
        DECIMAL unit_price
        DECIMAL total_price
        TIMESTAMP transaction_date
        TEXT note
        VARCHAR created_by
        VARCHAR updated_by
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    %% Relasi Master
    mst_users ||--o{ mst_user_addresses : "memiliki"
    mst_categories ||--o{ mst_products : "mengkategorikan"
    mst_brands ||--o{ mst_products : "menjadi brand"
    mst_media ||--o{ mst_bank_accounts : "digunakan sebagai QRIS"

    %% Relasi Transaksi - Pengguna
    mst_users ||--o{ trx_cart_items : "memiliki"
    mst_users ||--o{ trx_orders : "membuat"
    mst_users ||--o{ trx_product_ratings : "menulis"

    %% Relasi Transaksi - Produk
    mst_products ||--o{ trx_cart_items : "ada di"
    mst_products ||--o{ trx_order_items : "ada di"
    mst_products ||--o{ trx_product_ratings : "menerima"

    %% Relasi Transaksi - Pesanan
    trx_orders ||--|{ trx_order_items : "berisi"
    trx_orders ||--o{ trx_order_histories : "memiliki riwayat"
    trx_orders ||--o| trx_payments : "memiliki pembayaran"

    %% Relasi Ulasan
    trx_order_items ||--o{ trx_product_ratings : "menghasilkan"
```
