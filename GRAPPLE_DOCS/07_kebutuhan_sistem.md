# KEBUTUHAN SISTEM - PLATFORM E-COMMERCE

---

## A. KEBUTUHAN FUNGSIONAL

Kebutuhan fungsional mendeskripsikan fungsi-fungsi yang harus dapat dilakukan oleh sistem.

---

### MODUL 1: AUTENTIKASI & MANAJEMEN AKUN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-01 | Sistem dapat mendaftarkan pengguna baru dengan mengisi data nama lengkap, email, password, nomor telepon, tanggal lahir, jenis kelamin, dan alamat. |
| KF-02 | Sistem dapat mengirimkan email verifikasi secara otomatis setelah pengguna berhasil mendaftar. |
| KF-03 | Sistem dapat memverifikasi akun pengguna melalui token yang dikirimkan ke email. |
| KF-04 | Sistem dapat mengautentikasi pengguna dengan email dan password yang valid. |
| KF-05 | Sistem dapat membedakan hak akses antara pengguna dengan peran Customer dan Admin. |
| KF-06 | Sistem dapat mengirimkan email tautan reset password kepada pengguna yang lupa password. |
| KF-07 | Sistem dapat memperbarui password pengguna melalui token reset yang valid. |
| KF-08 | Sistem dapat menonaktifkan akun pengguna oleh Admin. |
| KF-09 | Sistem dapat menampilkan dan memperbarui data profil pengguna (nama, foto, nomor telepon, preferensi bahasa). |
| KF-10 | Sistem dapat mengelola sesi pengguna menggunakan JSON Web Token (JWT). |

---

### MODUL 2: MANAJEMEN PRODUK

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-11 | Sistem dapat menampilkan daftar seluruh produk yang tersedia. |
| KF-12 | Sistem dapat menampilkan detail produk meliputi nama, deskripsi, harga, stok, gambar, rating, dan ulasan. |
| KF-13 | Sistem dapat mencari produk berdasarkan kata kunci. |
| KF-14 | Sistem dapat menyaring (filter) produk berdasarkan kategori, brand, dan rentang harga. |
| KF-15 | Sistem dapat menampilkan produk dengan harga diskon dan harga grosir (bulk) jika tersedia. |
| KF-16 | Sistem dapat menambahkan produk baru beserta gambar, kategori, brand, harga, stok, dan satuan. |
| KF-17 | Sistem dapat memperbarui data produk yang sudah ada. |
| KF-18 | Sistem dapat menghapus produk dari sistem. |
| KF-19 | Sistem dapat memperbarui stok produk secara otomatis ketika pesanan dibuat. |
| KF-20 | Sistem dapat menampilkan rata-rata rating dan jumlah ulasan pada setiap produk. |

---

### MODUL 3: MANAJEMEN KATEGORI & BRAND

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-21 | Sistem dapat menambahkan kategori produk baru. |
| KF-22 | Sistem dapat menampilkan daftar semua kategori produk. |
| KF-23 | Sistem dapat memperbarui nama dan deskripsi kategori. |
| KF-24 | Sistem dapat menghapus kategori produk. |
| KF-25 | Sistem dapat menambahkan brand produk baru beserta logo. |
| KF-26 | Sistem dapat menampilkan daftar semua brand produk. |
| KF-27 | Sistem dapat memperbarui data brand. |
| KF-28 | Sistem dapat menghapus brand produk. |

---

### MODUL 4: KERANJANG BELANJA

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-29 | Sistem dapat menambahkan produk ke keranjang belanja pengguna. |
| KF-30 | Sistem dapat menampilkan daftar item dalam keranjang belanja beserta total harga. |
| KF-31 | Sistem dapat memperbarui jumlah (kuantitas) item dalam keranjang belanja. |
| KF-32 | Sistem dapat menghapus item tertentu dari keranjang belanja. |
| KF-33 | Sistem dapat mengosongkan seluruh isi keranjang belanja. |
| KF-34 | Sistem dapat menerapkan tipe harga yang sesuai (harga reguler atau harga grosir) berdasarkan kuantitas yang dipilih. |
| KF-35 | Sistem dapat mengisi ulang keranjang belanja berdasarkan riwayat pesanan sebelumnya (reorder). |

---

### MODUL 5: PEMESANAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-36 | Sistem dapat membuat pesanan baru dari item yang ada di keranjang belanja. |
| KF-37 | Sistem dapat menghasilkan nomor ID pesanan yang unik secara otomatis. |
| KF-38 | Sistem dapat memproses pesanan dengan tipe pengambilan di toko (Pickup). |
| KF-39 | Sistem dapat memproses pesanan dengan tipe pengiriman ke alamat pelanggan (Delivery). |
| KF-40 | Sistem dapat memvalidasi apakah alamat tujuan pengiriman berada dalam radius jangkauan toko. |
| KF-41 | Sistem dapat menghitung jarak pengiriman berdasarkan koordinat lokasi pelanggan dan lokasi toko. |
| KF-42 | Sistem dapat menampilkan daftar riwayat pesanan milik pengguna. |
| KF-43 | Sistem dapat menampilkan detail pesanan termasuk item, status, dan informasi pengiriman. |
| KF-44 | Sistem dapat memperbarui status pesanan oleh Admin (PENDING → PAID → PROCESSING → dst). |
| KF-45 | Sistem dapat membatalkan pesanan. |
| KF-46 | Sistem dapat mencatat setiap perubahan status pesanan ke dalam riwayat pesanan (order history). |
| KF-47 | Sistem dapat menampilkan seluruh daftar pesanan untuk keperluan manajemen Admin. |

---

### MODUL 6: PEMBAYARAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-48 | Sistem dapat memproses pesanan dengan metode pembayaran Transfer Bank. |
| KF-49 | Sistem dapat memproses pesanan dengan metode pembayaran QRIS. |
| KF-50 | Sistem dapat memproses pesanan dengan metode pembayaran COD (bayar di tempat). |
| KF-51 | Sistem dapat menampilkan informasi rekening bank tujuan transfer kepada pelanggan. |
| KF-52 | Sistem dapat menampilkan kode QR (QRIS) toko kepada pelanggan. |
| KF-53 | Sistem dapat menerima unggahan foto bukti pembayaran dari pelanggan. |
| KF-54 | Sistem dapat menampilkan daftar pembayaran yang menunggu verifikasi kepada Admin. |
| KF-55 | Sistem dapat mengonfirmasi (memverifikasi) pembayaran oleh Admin. |
| KF-56 | Sistem dapat menolak pembayaran yang tidak valid oleh Admin. |
| KF-57 | Sistem dapat memperbarui status pesanan menjadi PAID secara otomatis setelah pembayaran dikonfirmasi. |

---

### MODUL 7: ALAMAT PENGGUNA

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-58 | Sistem dapat menampilkan daftar alamat pengiriman yang tersimpan milik pengguna. |
| KF-59 | Sistem dapat menambahkan alamat pengiriman baru dengan label, nama penerima, nomor telepon, dan koordinat GPS. |
| KF-60 | Sistem dapat memperbarui data alamat pengiriman. |
| KF-61 | Sistem dapat menghapus alamat pengiriman. |
| KF-62 | Sistem dapat menetapkan satu alamat sebagai alamat utama (default). |

---

### MODUL 8: RATING & ULASAN PRODUK

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-63 | Sistem dapat menampilkan daftar produk yang belum diulas dari pesanan yang sudah selesai. |
| KF-64 | Sistem dapat menerima penilaian rating (1–5 bintang) dan komentar ulasan dari pelanggan. |
| KF-65 | Sistem dapat membatasi ulasan hanya untuk produk yang sudah benar-benar dibeli dan diterima. |
| KF-66 | Sistem dapat memperbarui rata-rata rating produk secara otomatis setelah ulasan baru masuk. |
| KF-67 | Sistem dapat menampilkan seluruh ulasan pelanggan pada halaman detail produk. |

---

### MODUL 9: PENGIRIMAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-68 | Sistem dapat memperbarui status pengiriman pesanan (SHIPPED → ON_DELIVERY → DELIVERED). |
| KF-69 | Sistem dapat menerima unggahan foto bukti pengiriman oleh Admin. |
| KF-70 | Sistem dapat menampilkan informasi jarak dan status pengiriman kepada pelanggan. |
| KF-71 | Sistem dapat mencatat waktu pengiriman diterima (delivered_at). |

---

### MODUL 10: MANAJEMEN PENGGUNA (ADMIN)

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-72 | Sistem dapat menampilkan daftar seluruh pengguna terdaftar. |
| KF-73 | Sistem dapat menampilkan detail data pengguna tertentu. |
| KF-74 | Sistem dapat mengaktifkan atau menonaktifkan akun pengguna. |

---

### MODUL 11: REKENING BANK & METODE PEMBAYARAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-75 | Sistem dapat menambahkan rekening bank toko baru. |
| KF-76 | Sistem dapat mengunggah gambar QRIS untuk metode pembayaran QRIS. |
| KF-77 | Sistem dapat memperbarui informasi rekening bank. |
| KF-78 | Sistem dapat menonaktifkan rekening bank yang tidak digunakan lagi. |
| KF-79 | Sistem dapat menghapus rekening bank. |

---

### MODUL 12: PENGUMUMAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-80 | Sistem dapat menampilkan pengumuman yang sedang aktif kepada seluruh pengunjung. |
| KF-81 | Sistem dapat menambahkan pengumuman baru dengan judul, isi, dan rentang tanggal tayang. |
| KF-82 | Sistem dapat memperbarui isi pengumuman. |
| KF-83 | Sistem dapat menonaktifkan atau menghapus pengumuman. |

---

### MODUL 13: PENGELUARAN & DISTRIBUTOR

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-84 | Sistem dapat mencatat pengeluaran operasional toko (nama, jumlah, harga satuan, tanggal). |
| KF-85 | Sistem dapat menampilkan daftar riwayat pengeluaran. |
| KF-86 | Sistem dapat memperbarui dan menghapus data pengeluaran. |
| KF-87 | Sistem dapat mencatat pembayaran kepada distributor (nama distributor, jumlah, tanggal). |
| KF-88 | Sistem dapat menampilkan riwayat pembayaran distributor. |

---

### MODUL 14: PENGATURAN TOKO

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-89 | Sistem dapat menampilkan pengaturan toko saat ini (nama, alamat, koordinat, radius). |
| KF-90 | Sistem dapat memperbarui pengaturan toko oleh Admin, termasuk nama toko, alamat, koordinat GPS, radius maksimal pengiriman, dan minimum pembelian untuk pengiriman. |

---

### MODUL 15: STATISTIK & LAPORAN

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-91 | Sistem dapat menampilkan ringkasan statistik dashboard (total pendapatan, jumlah pesanan, jumlah pelanggan, pembayaran pending). |
| KF-92 | Sistem dapat menampilkan grafik penjualan bulanan. |
| KF-93 | Sistem dapat menampilkan daftar produk terlaris. |
| KF-94 | Sistem dapat menampilkan kategori dengan penjualan tertinggi. |
| KF-95 | Sistem dapat menampilkan distribusi penggunaan metode pembayaran. |
| KF-96 | Sistem dapat menampilkan statistik pembayaran ke distributor per bulan. |

---

### MODUL 16: MANAJEMEN MEDIA

| No | Kebutuhan Fungsional |
|----|----------------------|
| KF-97 | Sistem dapat mengunggah file gambar dan menyimpannya ke layanan penyimpanan cloud (Cloudinary). |
| KF-98 | Sistem dapat menampilkan daftar file media yang tersimpan. |
| KF-99 | Sistem dapat menghapus file media yang sudah tidak digunakan. |

---

**Total Kebutuhan Fungsional: 99 poin**

---
---

## B. KEBUTUHAN NON-FUNGSIONAL

Kebutuhan non-fungsional mendeskripsikan kualitas, batasan, dan standar yang harus dipenuhi sistem secara keseluruhan.

| No | Kebutuhan Non-Fungsional |
|----|--------------------------|
| KNF-01 | Sistem harus dapat beroperasi selama 24 jam penuh, 7 hari seminggu (24/7). |
| KNF-02 | Sistem harus dapat menampilkan halaman kepada pengguna dalam waktu tidak lebih dari 3 detik pada kondisi jaringan normal. |
| KNF-03 | Sistem harus dirancang untuk dapat menangani peningkatan jumlah pengguna dan data seiring berjalannya waktu tanpa menurunkan kinerja sistem. |
| KNF-04 | Sistem harus mudah untuk dipelihara dan dikembangkan lebih lanjut dengan menggunakan arsitektur yang modular dan terstruktur. |
| KNF-05 | Sistem harus kompatibel dengan berbagai browser web modern, termasuk Google Chrome, Mozilla Firefox, Microsoft Edge, dan Safari. |
| KNF-06 | Sistem harus mendukung tampilan yang responsif sehingga dapat digunakan dengan nyaman di perangkat desktop, tablet, maupun smartphone. |
| KNF-07 | Sistem harus mendukung integrasi dengan sistem lain yang relevan, seperti sistem pembayaran online (Transfer Bank, QRIS) dan API eksternal untuk notifikasi email. |
| KNF-08 | Sistem harus menerapkan mekanisme keamanan data dengan menggunakan enkripsi password (bcrypt), autentikasi berbasis token (JWT), dan kontrol akses berbasis peran (RBAC). |
| KNF-09 | Antarmuka pengguna harus intuitif dan mudah digunakan serta menampilkan pesan kesalahan yang jelas saat terjadi kegagalan operasi. |
| KNF-10 | Sistem harus memastikan integritas data transaksi sehingga proses pembuatan pesanan bersifat atomik (semua berhasil atau semua dibatalkan). |

---

## Ringkasan Keseluruhan

| Jenis Kebutuhan | Jumlah |
|-----------------|--------|
| Kebutuhan Fungsional | **99 poin** (16 modul) |
| Kebutuhan Non-Fungsional | **10 poin** |
| **Total** | **109 poin** |
