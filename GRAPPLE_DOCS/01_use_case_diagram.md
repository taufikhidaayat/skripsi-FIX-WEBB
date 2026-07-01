# USE CASE DIAGRAM - SISTEM E-COMMERCE

## 3.3.1. Use Case Diagram

Use Case Diagram digunakan untuk menggambarkan interaksi antara pengguna sistem dengan sistem itu sendiri. Diagram ini menggambarkan berbagai skenario yang mungkin terjadi dalam proses jual beli secara daring, mulai dari pendaftaran pengguna hingga proses penyelesaian pesanan. Dalam sistem ini, aktor utamanya yaitu Pelanggan dan Admin. Pelanggan berinteraksi dengan sistem melalui berbagai skenario, seperti melakukan registrasi akun, login, menelusuri dan mencari produk, mengelola keranjang belanja, melakukan pemesanan, pemesanan ulang, mengunggah bukti pembayaran, mengelola profil dan alamat pengiriman, mengganti bahasa antarmuka, serta memberikan ulasan produk. Admin memiliki peran untuk memverifikasi pembayaran, memproses pesanan, melakukan pemeriksaan pra-pengiriman, mengirim pesanan, mengelola produk, kategori, brand, pengguna, banner, pengumuman, metode pembayaran, pengeluaran, distributor, serta memantau statistik penjualan melalui dashboard. Dengan menggunakan use case diagram, gambaran tentang proses interaksi ini menjadi lebih jelas dan memudahkan dalam mendefinisikan fungsionalitas yang harus ada dalam sistem untuk mendukung kebutuhan pengguna. Gambar 3.2 merupakan gambaran dari use case diagram untuk sistem e-commerce ini.

---

## Diagram Use Case

> **Cara membuka di draw.io (rekomendasi):**
> 1. Buka [`use_case_diagram.drawio`](use_case_diagram.drawio) langsung di [draw.io](https://app.diagrams.net) (File → Open From → Device)
> 2. Atau buka file XML, salin seluruh isinya, lalu di draw.io pilih **Extras → Edit Diagram → Replace existing drawing → OK**
>
> Setelah dibuka, semua node (use case, aktor, panah, label) bisa digeser, dipindah, dan diatur ulang sesuai kebutuhan.

Diagram menampilkan **52 use case logis**. Pada file draw.io, Login dan Logout divisualkan terpisah untuk Pelanggan dan Admin agar relasi lebih rapi, sehingga terdapat 54 node visual use case.

| Zona | Aktor | Warna | Jumlah |
|------|-------|-------|--------|
| Penelusuran & Katalog Produk | Pelanggan | Merah Muda `#FFCCCC` | 5 (UC06–UC10) |
| Autentikasi Akun | Pelanggan | Merah Muda `#FFCCCC` | 3 (UC01–UC03) |
| Keranjang Belanja | Pelanggan | Merah Muda `#FFCCCC` | 3 (UC11–UC13) |
| Pemesanan & Riwayat Pelanggan | Pelanggan | Merah Muda `#FFCCCC` | 11 (UC14–UC24) |
| Profil & Akun Pelanggan | Pelanggan | Merah Muda `#FFCCCC` | 5 (UC25–UC28, UC51) |
| Sesi Pengguna (bersama) | Pelanggan & Admin | Hijau Muda `#D5E8D4` | 2 (UC04, UC05) |
| Manajemen Pesanan (Admin) | Admin | Biru Muda `#CCE5FF` | 13 (UC29–UC40, UC52) |
| Manajemen Master Data (Admin) | Admin | Biru Muda `#CCE5FF` | 10 (UC41–UC50) |

Login (UC04) dan Logout (UC05) digunakan sebagai use case sesi. Use case transaksi, profil, dan admin memiliki precondition pengguna sudah login, sehingga tidak lagi digambar sebagai relasi `<<include>>` ke Login. Pendekatan ini lebih sesuai dengan logika UML dan membuat diagram tetap rapi serta mudah dibaca.

### Penanda Revisi pada Diagram

Pada file draw.io, perubahan dari versi sebelumnya diberi penanda visual agar mudah dibedakan:

| Penanda | Keterangan |
|---------|------------|
| Node kuning dengan label `BARU` | Use case baru yang ditambahkan, yaitu UC23, UC51, dan UC52 |
| Node oranye dengan label `REVISI` | Use case yang logikanya disesuaikan dengan implementasi sistem |
| Garis relasi oranye tebal | Relasi `include` atau `extend` yang baru atau mengalami perubahan |
| Catatan merah | Relasi yang dihapus karena tidak sesuai logika UML, terutama relasi `include` menuju Login |

---

## Keterangan Warna

| Warna | Kode Hex | Keterangan |
|-------|----------|-----------|
| Merah Muda | `#FFCCCC` / border `#CC0000` | Fungsionalitas **Pelanggan** (Aplikasi Customer) |
| Biru Muda | `#CCE5FF` / border `#0066CC` | Fungsionalitas **Admin** (Aplikasi CMS) |
| Hijau Muda | `#D5E8D4` / border `#1A6628` | Fungsionalitas **Bersama** (Login & Logout) |

---

## Deskripsi Use Case

### UC-01: Registrasi Akun
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan membuat akun baru dengan mengisi data diri |
| **Precondition** | Pelanggan belum memiliki akun |
| **Main Flow** | 1. Pelanggan mengisi form registrasi (nama, email, password) → 2. Sistem memvalidasi data → 3. Sistem menyimpan akun → 4. Sistem mengirim email verifikasi |
| **Alternative Flow** | Email sudah terdaftar → Tampilkan pesan "Email sudah digunakan" |
| **Postcondition** | Akun berhasil dibuat, menunggu verifikasi email |

### UC-02: Verifikasi Email
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengaktifkan akun melalui tautan verifikasi yang dikirim ke email |
| **Precondition** | Pelanggan telah mendaftar dan menerima email verifikasi |
| **Main Flow** | 1. Pelanggan mengklik tautan di email → 2. Sistem memvalidasi token → 3. Sistem mengaktifkan akun → 4. Pelanggan diarahkan ke halaman login |
| **Alternative Flow** | Token tidak valid atau kadaluarsa → Tampilkan pesan kesalahan |
| **Postcondition** | Akun aktif dan dapat digunakan untuk login |

### UC-03: Reset Kata Sandi
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memperbarui kata sandi melalui proses verifikasi email |
| **Precondition** | Pelanggan memiliki akun terdaftar |
| **Main Flow** | 1. Pelanggan memasukkan email → 2. Sistem mengirim tautan reset → 3. Pelanggan memasukkan kata sandi baru → 4. Sistem memperbarui kata sandi |
| **Alternative Flow** | Email tidak terdaftar → Tampilkan pesan "Email tidak ditemukan" |
| **Postcondition** | Kata sandi berhasil diperbarui |

### UC-04: Login
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan, Admin |
| **Deskripsi** | Pengguna masuk ke sistem menggunakan email dan kata sandi |
| **Precondition** | Pengguna memiliki akun yang telah diverifikasi |
| **Main Flow** | 1. Pengguna mengisi email dan kata sandi → 2. Sistem memvalidasi kredensial → 3. Sistem membuat token sesi → 4. Pengguna diarahkan ke halaman utama |
| **Alternative Flow** | Email atau kata sandi salah → Tampilkan pesan kesalahan; Akun belum diverifikasi → Tampilkan pesan "Akun belum diverifikasi" |
| **Postcondition** | Pengguna berhasil login dan sesi aktif |

### UC-05: Logout
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan, Admin |
| **Deskripsi** | Pengguna keluar dari sesi aktif sistem |
| **Precondition** | Pengguna sedang dalam sesi aktif |
| **Main Flow** | 1. Pengguna mengklik tombol Logout → 2. Sistem menghapus token sesi → 3. Pengguna diarahkan ke halaman login |
| **Postcondition** | Sesi pengguna berakhir |

### UC-06: Melihat Beranda
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat halaman utama yang berisi banner, kategori, produk, brand, dan pengumuman toko |
| **Precondition** | - |
| **Main Flow** | 1. Pelanggan membuka aplikasi → 2. Sistem menampilkan halaman beranda beserta kontennya |
| **Postcondition** | Halaman beranda ditampilkan |

### UC-07: Melihat Daftar Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat daftar produk yang tersedia dengan fitur filter dan pengurutan |
| **Precondition** | - |
| **Main Flow** | 1. Pelanggan membuka halaman produk → 2. Pelanggan dapat memfilter berdasarkan kategori, brand, atau harga → 3. Sistem menampilkan daftar produk sesuai filter |
| **Postcondition** | Daftar produk ditampilkan |

### UC-08: Mencari Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mencari produk berdasarkan kata kunci |
| **Precondition** | - |
| **Main Flow** | 1. Pelanggan memasukkan kata kunci pada kolom pencarian → 2. Sistem menampilkan hasil pencarian |
| **Alternative Flow** | Produk tidak ditemukan → Tampilkan pesan "Produk tidak ditemukan" |
| **Postcondition** | Hasil pencarian produk ditampilkan |

### UC-09: Melihat Detail Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat informasi lengkap suatu produk |
| **Precondition** | - |
| **Main Flow** | 1. Pelanggan mengklik produk → 2. Sistem menampilkan detail (gambar, deskripsi, harga, harga grosir, stok, brand, kategori) |
| **Postcondition** | Detail produk ditampilkan |

### UC-10: Melihat Ulasan Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat ulasan dan rating produk dari pembeli sebelumnya |
| **Precondition** | Pelanggan membuka halaman detail produk |
| **Main Flow** | 1. Pelanggan menggulir ke bagian ulasan → 2. Sistem menampilkan daftar ulasan dan rata-rata rating |
| **Postcondition** | Ulasan produk ditampilkan |

### UC-11: Menambahkan ke Keranjang
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan menambahkan produk ke keranjang belanja |
| **Precondition** | Pelanggan sudah login, produk tersedia |
| **Main Flow** | 1. Pelanggan mengklik "Tambah ke Keranjang" → 2. Sistem memeriksa stok → 3. Sistem menambahkan item ke keranjang |
| **Alternative Flow** | Stok tidak mencukupi → Tampilkan pesan "Stok tidak mencukupi" |
| **Postcondition** | Item berhasil ditambahkan ke keranjang |

### UC-12: Mengubah Kuantitas Keranjang
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengubah jumlah item dalam keranjang belanja |
| **Precondition** | Pelanggan sudah login, memiliki item di keranjang |
| **Main Flow** | 1. Pelanggan mengubah jumlah item → 2. Sistem memvalidasi stok → 3. Sistem memperbarui kuantitas dan subtotal |
| **Alternative Flow** | Kuantitas melebihi stok → Tampilkan pesan kesalahan |
| **Postcondition** | Kuantitas item diperbarui |

### UC-13: Menghapus Item Keranjang
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan menghapus item dari keranjang belanja |
| **Precondition** | Pelanggan sudah login, memiliki item di keranjang |
| **Main Flow** | 1. Pelanggan mengklik hapus → 2. Sistem menghapus item dari keranjang |
| **Postcondition** | Item berhasil dihapus dari keranjang |

### UC-14: Membuat Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melakukan checkout dari keranjang belanja untuk membuat pesanan baru |
| **Precondition** | Pelanggan sudah login, keranjang tidak kosong |
| **Main Flow** | 1. Pelanggan membuka keranjang → 2. Memilih tipe pesanan (include UC-15) → 3. Memilih metode pembayaran (include UC-16) → 4. Sistem memeriksa kelayakan diskon (extend UC-17) → 5. Pelanggan mengklik "Buat Pesanan" → 6. Sistem membuat pesanan dan mengosongkan keranjang |
| **Alternative Flow** | Keranjang kosong → Tampilkan pesan "Keranjang kosong" |
| **Postcondition** | Pesanan berhasil dibuat dengan status PENDING |

### UC-15: Memilih Tipe Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memilih tipe pesanan ambil di toko atau pengiriman |
| **Precondition** | Pelanggan sedang dalam proses membuat pesanan |
| **Main Flow** | 1. Pelanggan memilih tipe "Ambil di Toko" atau "Pengiriman" → 2. Jika pengiriman, pelanggan mengisi data alamat dan nomor telepon penerima → 3. Sistem memvalidasi jarak pengiriman |
| **Alternative Flow** | Alamat di luar jangkauan pengiriman → Tampilkan pesan peringatan jarak |
| **Postcondition** | Tipe pesanan terpilih |

### UC-16: Memilih Metode Pembayaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memilih metode pembayaran Transfer Bank atau QRIS |
| **Precondition** | Pelanggan sedang dalam proses membuat pesanan |
| **Main Flow** | 1. Pelanggan memilih metode Transfer Bank atau QRIS → 2. Sistem menyimpan pilihan metode pembayaran |
| **Postcondition** | Metode pembayaran terpilih |

### UC-17: Mendapat Diskon Pembelian Pertama
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Sistem menerapkan diskon otomatis untuk pembelian pertama pelanggan |
| **Precondition** | Pelanggan belum pernah melakukan pemesanan sebelumnya |
| **Main Flow** | 1. Sistem mendeteksi bahwa ini adalah pembelian pertama → 2. Sistem menghitung dan menerapkan diskon pada total harga |
| **Postcondition** | Diskon pembelian pertama berhasil diterapkan |

### UC-18: Mengunggah Bukti Pembayaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengunggah gambar bukti pembayaran setelah melakukan transfer |
| **Precondition** | Pesanan sudah dibuat dengan metode Transfer Bank atau QRIS, status pembayaran UNPAID |
| **Main Flow** | 1. Pelanggan membuka detail pesanan → 2. Pelanggan memilih dan mengunggah gambar bukti → 3. Sistem menyimpan bukti → 4. Status pembayaran berubah menjadi PENDING |
| **Alternative Flow** | Format file tidak valid → Tampilkan pesan kesalahan format |
| **Postcondition** | Bukti pembayaran tersimpan, menunggu verifikasi admin |

### UC-19: Membatalkan Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan membatalkan pesanan yang belum diproses |
| **Precondition** | Pelanggan sudah login, pesanan berstatus PENDING dan belum dibayar |
| **Main Flow** | 1. Pelanggan mengklik "Batalkan Pesanan" → 2. Pelanggan mengonfirmasi pembatalan → 3. Sistem mengubah status menjadi CANCELLED |
| **Alternative Flow** | Pesanan sudah diproses → Tampilkan pesan "Pesanan tidak dapat dibatalkan" |
| **Postcondition** | Pesanan dibatalkan |

### UC-20: Melihat Daftar Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat riwayat seluruh pesanan |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan membuka halaman pesanan → 2. Sistem menampilkan daftar pesanan beserta status terkini |
| **Postcondition** | Daftar pesanan ditampilkan |

### UC-21: Melihat Detail Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat informasi lengkap suatu pesanan |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan mengklik pesanan → 2. Sistem menampilkan detail pesanan, item, informasi pembayaran, dan riwayat status |
| **Postcondition** | Detail pesanan ditampilkan |

### UC-22: Melihat Riwayat Status Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memantau perubahan status pesanan secara kronologis dalam bentuk timeline |
| **Precondition** | Pelanggan membuka halaman detail pesanan |
| **Main Flow** | 1. Pelanggan melihat bagian riwayat status → 2. Sistem menampilkan timeline perubahan status dari terbaru ke terlama |
| **Postcondition** | Riwayat status pesanan ditampilkan |

### UC-23: Melakukan Pemesanan Ulang
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengisi ulang keranjang berdasarkan item dari pesanan sebelumnya |
| **Precondition** | Pelanggan sudah login dan memiliki riwayat pesanan |
| **Main Flow** | 1. Pelanggan membuka detail pesanan sebelumnya -> 2. Pelanggan memilih Pesan Ulang -> 3. Sistem memasukkan item pesanan ke keranjang |
| **Alternative Flow** | Produk tidak tersedia atau stok tidak mencukupi -> Sistem menampilkan pesan kesalahan |
| **Postcondition** | Keranjang berisi item dari pesanan sebelumnya dan pelanggan dapat melanjutkan checkout |

### UC-24: Memberikan Ulasan Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memberikan penilaian bintang dan komentar untuk produk yang telah dibeli |
| **Precondition** | Pelanggan sudah login, pesanan berstatus COMPLETED |
| **Main Flow** | 1. Pelanggan membuka bagian ulasan pada detail pesanan → 2. Pelanggan memilih bintang (1–5) dan menuliskan komentar → 3. Sistem menyimpan ulasan dan memperbarui rata-rata rating produk |
| **Alternative Flow** | Produk sudah diulas → Pelanggan dapat memperbarui ulasan |
| **Postcondition** | Ulasan tersimpan, rata-rata rating produk diperbarui |

### UC-25: Melihat Profil Akun
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan melihat informasi profil akun |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan membuka halaman profil → 2. Sistem menampilkan data profil |
| **Postcondition** | Informasi profil ditampilkan |

### UC-26: Mengedit Profil
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan memperbarui informasi profil termasuk foto profil |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan mengubah data profil → 2. Pelanggan mengklik simpan → 3. Sistem memperbarui data profil |
| **Postcondition** | Profil berhasil diperbarui |

### UC-27: Mengelola Alamat Pengiriman
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan menambah, mengedit, menghapus, dan mengatur alamat pengiriman sebagai default |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan membuka bagian alamat pada profil → 2. Pelanggan melakukan operasi pada data alamat |
| **Postcondition** | Data alamat berhasil diperbarui |

### UC-28: Mengubah Kata Sandi
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengubah kata sandi akun melalui halaman profil |
| **Precondition** | Pelanggan sudah login |
| **Main Flow** | 1. Pelanggan memasukkan kata sandi lama dan kata sandi baru → 2. Sistem memverifikasi kata sandi lama → 3. Sistem memperbarui kata sandi |
| **Alternative Flow** | Kata sandi lama salah → Tampilkan pesan "Kata sandi lama tidak sesuai" |
| **Postcondition** | Kata sandi berhasil diperbarui |

### UC-51: Mengganti Bahasa Antarmuka
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Pelanggan |
| **Deskripsi** | Pelanggan mengganti preferensi bahasa antarmuka aplikasi |
| **Precondition** | Pelanggan membuka aplikasi atau halaman profil |
| **Main Flow** | 1. Pelanggan memilih bahasa -> 2. Sistem menyimpan preferensi bahasa pada cookie atau profil pengguna -> 3. Antarmuka ditampilkan sesuai bahasa yang dipilih |
| **Postcondition** | Preferensi bahasa pelanggan diperbarui |

### UC-29: Melihat Dashboard Statistik
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin memantau statistik bisnis seperti total pendapatan, jumlah pesanan, produk terlaris, dan grafik penjualan bulanan |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka dashboard → 2. Sistem menampilkan statistik, grafik penjualan, dan pesanan terbaru |
| **Postcondition** | Data statistik bisnis ditampilkan |

### UC-30: Melihat Daftar Pesanan (Admin)
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin melihat seluruh daftar pesanan dari semua pelanggan |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman manajemen pesanan → 2. Sistem menampilkan tabel pesanan dengan fitur pencarian dan pengurutan |
| **Postcondition** | Daftar pesanan ditampilkan |

### UC-31: Melihat Detail Pesanan (Admin)
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin melihat informasi lengkap suatu pesanan termasuk bukti pembayaran |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin mengklik pesanan → 2. Sistem menampilkan detail item, data pelanggan, pembayaran, dan riwayat status |
| **Postcondition** | Detail pesanan ditampilkan |

### UC-32: Memverifikasi Pembayaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin memeriksa dan mengonfirmasi bukti pembayaran yang diunggah pelanggan |
| **Precondition** | Admin sudah login, terdapat pembayaran berstatus PENDING |
| **Main Flow** | 1. Admin membuka wizard verifikasi pesanan → 2. Admin memeriksa gambar bukti pembayaran → 3. Admin mengklik "Verifikasi Pembayaran" → 4. Status pembayaran berubah menjadi CONFIRMED dan status pesanan menjadi PAID |
| **Alternative Flow** | Bukti tidak valid → Admin menolak pembayaran (extend UC-33) |
| **Postcondition** | Status pembayaran dan pesanan diperbarui |

### UC-33: Menolak Pembayaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menolak bukti pembayaran yang tidak valid |
| **Precondition** | Admin sedang dalam proses verifikasi pembayaran |
| **Main Flow** | 1. Admin mengklik "Tolak Pembayaran" -> 2. Sistem mengubah status pembayaran menjadi REJECTED -> 3. Sistem mengubah status pesanan menjadi CANCELLED |
| **Postcondition** | Status pembayaran berubah menjadi REJECTED dan pesanan dibatalkan |

### UC-34: Memproses Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin mengubah status pesanan dari PAID ke PROCESSING kemudian ke tahap berikutnya sesuai tipe pesanan |
| **Precondition** | Admin sudah login, pesanan berstatus PAID |
| **Main Flow** | 1. Admin mengklik "Tandai Sedang Diproses" -> Status menjadi PROCESSING -> 2. Untuk pickup, admin menandai siap diambil (extend UC-35) -> 3. Untuk delivery, admin melakukan pemeriksaan pra-pengiriman (extend UC-52) lalu menandai dalam pengiriman (extend UC-36) |
| **Postcondition** | Status pesanan diperbarui ke tahap berikutnya |

### UC-35: Menandai Siap Diambil
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menandai pesanan tipe ambil di toko sebagai siap diambil oleh pelanggan |
| **Precondition** | Pesanan berstatus PROCESSING dengan tipe PICKUP |
| **Main Flow** | 1. Admin mengklik "Tandai Siap Diambil" → 2. Sistem mengubah status menjadi READY_FOR_PICKUP |
| **Postcondition** | Status pesanan berubah menjadi READY_FOR_PICKUP |

### UC-52: Pemeriksaan Pra-Pengiriman
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin melakukan pemeriksaan pesanan sebelum pesanan tipe pengiriman dikirim ke alamat pelanggan |
| **Precondition** | Pesanan berstatus PROCESSING dengan tipe DELIVERY |
| **Main Flow** | 1. Admin membuka wizard pesanan -> 2. Admin memastikan item dan data pengiriman sudah sesuai -> 3. Sistem menandai pesanan sebagai siap dikirim atau SHIPPED |
| **Postcondition** | Pesanan delivery siap masuk tahap pengiriman |

### UC-36: Menandai Dalam Pengiriman
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menandai pesanan tipe pengiriman sebagai sedang dalam perjalanan ke alamat pelanggan |
| **Precondition** | Pesanan bertipe DELIVERY dan telah melewati pemeriksaan pra-pengiriman |
| **Main Flow** | 1. Admin mengklik "Tandai Dalam Pengiriman" → 2. Sistem mengubah status menjadi ON_DELIVERY |
| **Postcondition** | Status pesanan berubah menjadi ON_DELIVERY |

### UC-37: Mengonfirmasi Pengiriman
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin mengonfirmasi bahwa pesanan telah sampai ke tangan pelanggan dengan mengunggah foto bukti pengiriman |
| **Precondition** | Pesanan berstatus ON_DELIVERY |
| **Main Flow** | 1. Admin mengunggah foto bukti pengiriman → 2. Admin mengklik "Konfirmasi Terkirim" → 3. Sistem mengubah status menjadi DELIVERED |
| **Postcondition** | Status pesanan berubah menjadi DELIVERED, foto bukti tersimpan |

### UC-38: Menyelesaikan Pesanan
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menyelesaikan pesanan setelah pelanggan menerima barang |
| **Precondition** | Pesanan berstatus DELIVERED atau READY_FOR_PICKUP |
| **Main Flow** | 1. Admin mengklik "Selesaikan Pesanan" → 2. Sistem mengubah status menjadi COMPLETED |
| **Postcondition** | Pesanan selesai, pelanggan dapat memberikan ulasan produk |

### UC-39: Membatalkan Pesanan (Admin)
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin membatalkan pesanan |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin mengklik batalkan pesanan → 2. Admin mengonfirmasi → 3. Sistem mengubah status menjadi CANCELLED |
| **Postcondition** | Pesanan dibatalkan |

### UC-40: Membuat Pesanan (Admin)
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin membuat pesanan baru untuk transaksi langsung di toko dengan metode pembayaran COD/tunai |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman buat pesanan -> 2. Admin memilih produk dan kuantitas -> 3. Admin memasukkan jumlah pembayaran tunai -> 4. Sistem membuat pesanan dengan status COMPLETED dan pembayaran CONFIRMED |
| **Postcondition** | Pesanan berhasil dibuat |

### UC-41: Mengelola Produk
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menambah, melihat, mengedit, dan menghapus data produk pada katalog toko |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman manajemen produk → 2. Admin melakukan operasi CRUD pada data produk termasuk unggah gambar |
| **Postcondition** | Data produk berhasil diperbarui |

### UC-42: Mengelola Kategori
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menambah, mengedit, dan menghapus kategori produk |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman kategori → 2. Admin melakukan operasi CRUD pada data kategori |
| **Postcondition** | Data kategori berhasil diperbarui |

### UC-43: Mengelola Brand
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menambah, mengedit, dan menghapus brand produk |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman brand → 2. Admin melakukan operasi CRUD pada data brand |
| **Postcondition** | Data brand berhasil diperbarui |

### UC-44: Mengelola Pengguna
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin melihat, memeriksa detail, dan mengedit data pengguna yang terdaftar |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman manajemen pengguna → 2. Admin melihat daftar dan detail pengguna → 3. Admin dapat mengedit data pengguna |
| **Postcondition** | Data pengguna berhasil diperbarui |

### UC-45: Mengelola Banner
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menambah, mengedit, dan menghapus banner promosi yang ditampilkan di halaman beranda |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman banner → 2. Admin melakukan operasi CRUD pada data banner termasuk unggah gambar |
| **Postcondition** | Data banner diperbarui dan tampil di halaman beranda |

### UC-46: Mengelola Pengumuman
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin membuat, mengedit, dan menghapus pengumuman yang ditampilkan kepada pelanggan |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman pengumuman → 2. Admin melakukan operasi CRUD pada data pengumuman |
| **Postcondition** | Data pengumuman berhasil diperbarui |

### UC-47: Mengelola Metode Pembayaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin menambah, mengedit, dan menghapus rekening bank dan QRIS sebagai tujuan pembayaran pelanggan |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman metode pembayaran → 2. Admin melakukan operasi CRUD pada data rekening bank atau QRIS |
| **Postcondition** | Data metode pembayaran berhasil diperbarui |

### UC-48: Mengelola Pengeluaran
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin mencatat, mengedit, dan menghapus data pengeluaran operasional toko |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman pengeluaran → 2. Admin melakukan operasi CRUD pada data pengeluaran |
| **Postcondition** | Data pengeluaran berhasil diperbarui |

### UC-49: Mengelola Distributor
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin mencatat, mengedit, dan menghapus data transaksi pembayaran kepada distributor |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman distributor → 2. Admin melakukan operasi CRUD pada data distributor |
| **Postcondition** | Data distributor berhasil diperbarui |

### UC-50: Mengelola Pengaturan Toko
| Field | Keterangan |
|-------|-----------|
| **Aktor** | Admin |
| **Deskripsi** | Admin melihat dan memperbarui konfigurasi toko seperti nama, lokasi, radius pengiriman, dan pengaturan diskon |
| **Precondition** | Admin sudah login |
| **Main Flow** | 1. Admin membuka halaman pengaturan toko → 2. Admin mengubah konfigurasi → 3. Sistem memvalidasi dan menyimpan perubahan |
| **Alternative Flow** | Validasi gagal → Tampilkan pesan kesalahan |
| **Postcondition** | Pengaturan toko berhasil diperbarui |
