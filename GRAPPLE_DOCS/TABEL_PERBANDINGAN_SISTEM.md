# Tabel Perbandingan Sistem Lama dan Sistem Baru

Sistem lama merupakan aplikasi e-commerce berbasis MERN (MongoDB, Express, React, Node.js),
sedangkan sistem baru yang dikembangkan pada penelitian ini menggunakan arsitektur yang lebih
modular dengan Next.js, NestJS, dan PostgreSQL.

## Tabel 1. Perbandingan Arsitektur dan Teknologi

| Aspek | Sistem Lama (MERN) | Sistem Baru (Penelitian) |
|---|---|---|
| Pola arsitektur | Monolitik (satu frontend dan satu backend) | Terpisah menjadi tiga aplikasi: Store (pelanggan), CMS (admin), dan API Service |
| Framework frontend | React 16 (Create React App, Single Page Application) | Next.js 16 (App Router), React 19, mendukung Server-Side Rendering |
| Manajemen state | Redux dan Redux Thunk (manual) | TanStack React Query (caching dan sinkronisasi data otomatis) |
| Styling antarmuka | React-Bootstrap (Bootstrap CSS) | Tailwind CSS (desain kustom dan responsif) |
| Framework backend | Express.js (struktur bebas) | NestJS 11 (modular, dependency injection) |
| Bahasa pemrograman | JavaScript | TypeScript (frontend dan backend) |
| Basis data | MongoDB (NoSQL) dengan Mongoose | PostgreSQL (relasional) dengan Prisma ORM |
| Validasi data | Manual dan minim | Zod schema dan class-validator |
| Dokumentasi API | Tidak ada | Swagger / OpenAPI (otomatis) |
| Dukungan multibahasa | Tidak ada | Tiga bahasa: Indonesia, Inggris, dan Jawa |

## Tabel 2. Perbandingan Fitur Sistem

| Fitur | Sistem Lama (MERN) | Sistem Baru (Penelitian) |
|---|---|---|
| Katalog dan detail produk | Ada (dasar) | Ada (dilengkapi kategori dan brand) |
| Pengelolaan kategori dan brand | Berupa teks bebas pada tiap produk | Berupa data master (tabel tersendiri) yang dikelola terpusat |
| Keranjang belanja | Ada (hanya tersimpan di perangkat yang digunakan) | Ada (tersimpan di server, mengikuti akun sehingga sama di semua perangkat) |
| Checkout dan pemesanan | Ada | Ada, dilengkapi riwayat status pesanan |
| Metode pembayaran | Transfer bank dan QRIS (dengan unggah bukti bayar) | Transfer bank dan QRIS (dengan unggah bukti bayar dan pelacakan status pembayaran tersendiri) |
| Ulasan dan rating produk | Ada (dasar) | Ada, dilengkapi pelaporan ulasan untuk moderasi |
| Sistem poin loyalitas pelanggan | Tidak ada | Ada (poin diperoleh saat memberi ulasan, dapat ditukar saat pembayaran) |
| Daftar produk favorit (wishlist) | Tidak ada | Ada |
| Pengajuan retur barang | Tidak ada | Ada |
| Notifikasi email | Tidak ada | Ada (disertai pencatatan riwayat pengiriman email) |
| Alamat pengiriman dengan peta | Tidak ada | Ada (peta interaktif) |
| Dashboard statistik | Terbatas | Ada (analitik penjualan, kunjungan produk, dan pencarian) |
| Analitik pencarian dan kunjungan | Tidak ada | Ada |
| Manajemen pengeluaran | Ada | Ada |
| Manajemen pemasok/distributor | Ada | Ada |
| Pengumuman toko | Ada | Ada |
| Ekspor laporan ke Excel | Tidak ada | Ada |
| Pengaturan toko terpusat | Tidak ada | Ada |

## Tabel 3. Perbandingan Keamanan dan Kualitas Sistem

| Aspek | Sistem Lama (MERN) | Sistem Baru (Penelitian) |
|---|---|---|
| Autentikasi | Token JWT dan enkripsi kata sandi (bcrypt) | Token JWT, enkripsi kata sandi (bcrypt), dan penyimpanan sesi yang lebih aman |
| Pembatasan jumlah permintaan | Tidak ada | Ada (membatasi percobaan akses berlebihan untuk mencegah penyalahgunaan) |
| Pengamanan header HTTP | Tidak ada | Ada |
| Pengamanan akses antar layanan (kunci API) | Tidak ada | Ada |
| Penyimpanan gambar | Lokal di server (folder uploads) | Layanan penyimpanan gambar di cloud (Cloudinary) |
| Penjadwalan tugas otomatis | Tidak ada | Ada |
| Pengujian perangkat lunak | Tidak ada | Ada (pengujian unit dan menyeluruh) |
| Pencatatan aktivitas sistem (log) | Sederhana | Terstruktur dan lebih lengkap |
