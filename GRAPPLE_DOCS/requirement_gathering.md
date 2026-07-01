# Requirement Gathering & Analysis

> **Catatan penomoran tabel:** Sesuaikan nomor tabel (Tabel 3.X) dengan urutan tabel pada dokumen skripsi Anda.
>
> **Catatan penomoran lampiran:** Bagian ini menggunakan Lampiran 1 (Dokumentasi Observasi), Lampiran 2 (Hasil Wawancara Pemilik Toko), dan Lampiran 3 (Hasil Wawancara Pelanggan). Sesuaikan nomornya dengan urutan lampiran aktual di dokumen skripsi Anda.
>
> **Catatan foto/bukti observasi:** Foto kondisi toko, tangkapan layar percakapan pesanan via WhatsApp, dan dokumen pencatatan manual dimasukkan ke **Lampiran** (bukan ditempel langsung di bab ini). Ini adalah praktik standar skripsi Indonesia agar narasi BAB III tetap bersih dan akademis.

---

## 3.1. *Requirement Gathering*

Tahapan *requirement gathering* merupakan tahapan pertama GRAPPLE dengan tujuan untuk mengumpulkan informasi penunjang penelitian. Dalam penelitian ini, *requirement gathering* dilakukan dengan observasi, wawancara, dan studi literatur.

---

### 3.1.1. Observasi

Observasi dilakukan secara langsung terhadap proses bisnis dan operasional Toko Langgananku yang sedang berjalan. Tujuan observasi adalah untuk memahami alur kerja nyata di lapangan sebelum sistem baru dirancang, meliputi cara promosi produk, penyampaian informasi toko, pencatatan keuangan, proses pemesanan dan pembayaran, serta mekanisme pengiriman produk kepada pelanggan.

Berdasarkan hasil observasi, ditemukan bahwa Toko Langgananku sebelumnya pernah memiliki *website*, namun sudah tidak digunakan lagi karena dinilai kurang menarik pelanggan. Akibatnya, promosi produk, penyampaian informasi toko seperti jadwal operasional, serta proses pemesanan secara daring hingga saat ini masih sepenuhnya dilakukan melalui WhatsApp dan terbatas pada pelanggan yang datang langsung ke toko. Kondisi ini mempersempit jangkauan pasar dan membatasi kemudahan pelanggan dalam berbelanja.

Selain itu, ditemukan pula bahwa pencatatan pendapatan harian dan rekapitulasi pembayaran kepada distributor produk masih dilakukan secara manual menggunakan kertas. Metode pencatatan seperti ini rawan terjadi kesalahan, sulit untuk ditelusuri kembali apabila terdapat ketidaksesuaian data, dan membutuhkan waktu yang tidak sedikit sehingga dinilai tidak efisien. Dari sisi layanan pengiriman, Toko Langgananku juga belum memiliki sistem pengiriman mandiri dan selama ini enggan bekerja sama dengan pihak jasa pengiriman ketiga dikarenakan terkendala urusan administrasi, sehingga seluruh pesanan hanya dapat diambil langsung di toko.

Kondisi tersebut menunjukkan bahwa Toko Langgananku membutuhkan sebuah sistem informasi berbasis *website* yang mampu mendigitalisasi promosi dan pemesanan produk, mengotomasi pencatatan keuangan, serta menghadirkan fitur pengiriman mandiri sebagai daya tarik bagi pelanggan. Dokumentasi hasil observasi berupa foto kondisi toko dan tangkapan layar proses transaksi yang sedang berjalan terlampir pada Lampiran 1.

---

### 3.1.2. Wawancara

Wawancara pada penelitian ini bertujuan untuk mendapatkan informasi secara langsung dari pemilik dan pegawai Toko Langgananku. Teknik wawancara yang digunakan adalah teknik tidak terstruktur dengan memberikan pertanyaan yang tidak disusun terlebih dahulu, sehingga percakapan dapat berkembang secara alami sesuai kondisi yang ditemukan di lapangan. Wawancara dilaksanakan secara langsung di lokasi Toko Langgananku.

Wawancara dengan pemilik toko dilaksanakan untuk menggali informasi mengenai kendala operasional, kebutuhan fitur sistem baru, serta harapan terhadap dampak digitalisasi bagi keberlangsungan usaha. Pemilik toko menyampaikan bahwa *website* yang sebelumnya pernah dimiliki sudah tidak digunakan lagi karena tidak dilengkapi fitur-fitur yang dapat mendorong pelanggan untuk berbelanja secara daring, seperti promosi produk, program diskon, maupun insentif bagi pelanggan baru, sehingga pelanggan tidak memiliki alasan untuk beralih ke *website* dan seluruh aktivitas pemesanan kembali dilakukan melalui WhatsApp. Pemilik toko juga menyampaikan bahwa pencatatan pendapatan harian dan rekap pembayaran kepada distributor yang masih dilakukan secara manual di atas kertas seringkali menyulitkan penelusuran data dan dinilai membuang waktu. Di samping itu, pemilik toko mengungkapkan bahwa Toko Langgananku selama ini enggan bekerja sama dengan jasa pengiriman pihak ketiga dikarenakan terkendala administrasi, dan berharap sistem baru dapat menyediakan fitur pengiriman mandiri sehingga dapat menjadi daya tarik tambahan bagi pelanggan untuk beralih berbelanja melalui *website*. Lebih lanjut, pemilik toko menyatakan kebutuhan akan adanya sistem manajemen konten yang dilengkapi dengan *dashboard analytics* penjualan agar dapat memantau tren penjualan, produk terlaris, dan performa bisnis secara cepat dan akurat, sekaligus memudahkan pengelolaan tampilan dan konten *website*.

Wawancara dengan pegawai toko dilaksanakan untuk memahami tantangan operasional sehari-hari yang dihadapi oleh pengelola toko. Pegawai toko menyampaikan bahwa penanganan pesanan yang masuk melalui WhatsApp secara bersamaan seringkali menyulitkan dan berpotensi menimbulkan kesalahan, serta proses verifikasi pembayaran secara manual membutuhkan waktu dan perhatian tersendiri sehingga menghambat kelancaran operasional toko.

Hasil wawancara dengan pemilik dan pegawai Toko Langgananku terlampir pada Lampiran 2.

---

### 3.1.3. Studi Literatur

Studi literatur dilaksanakan dengan membaca jurnal, buku, skripsi, dan referensi lain dari berbagai sumber untuk mendapatkan informasi yang berkaitan dengan penelitian. Fokus referensi yang penulis cari yaitu referensi yang berkaitan dengan pengembangan sistem *e-commerce* berbasis web menggunakan Metode GRAPPLE serta pengujian menggunakan *Blackbox Testing* dan *Usability Testing*. Selain itu, penulis juga mencari referensi mengenai teknologi yang digunakan dalam pengembangan sistem, antara lain *framework* Next.js untuk antarmuka pengguna, NestJS untuk layanan *backend*, serta PostgreSQL sebagai sistem manajemen basis data. Kemudian, referensi-referensi tersebut akan dijadikan bahan yang mendukung dalam penelitian ini.

---

## 3.2. *Analysis*

Tahap *analysis* merupakan jembatan dari tahap *requirement gathering* dengan tahap *design*. Hasil observasi, wawancara, dan studi literatur pada tahap *requirement gathering* menjadi dasar dalam menganalisis kondisi sistem yang sedang berjalan serta kebutuhan sistem yang akan dibangun untuk Toko Langgananku. Berikut merupakan tahapan analisis kebutuhan yang dilakukan pada penelitian ini.

---

### 3.2.1. Kebutuhan Fungsional

Berdasarkan hasil pengumpulan informasi terkait sistem *e-commerce* Toko Langgananku, penulis melakukan analisis untuk mendapatkan kebutuhan fungsional sistem. Aplikasi ini diharapkan mampu memenuhi proses-proses sebagai berikut.

**Tabel 3.1** Kebutuhan Fungsional Sistem *E-Commerce* Toko Langgananku

| No. | Kebutuhan Fungsionalitas |
|:---:|---|
| 1. | Sistem dapat melakukan *login* sebagai pelanggan |
| 2. | Sistem dapat melakukan *login* sebagai admin |
| 3. | Sistem dapat melakukan registrasi pelanggan |
| 4. | Sistem dapat melakukan verifikasi email setelah registrasi |
| 5. | Sistem dapat melakukan *reset* kata sandi pelanggan |
| 6. | Sistem dapat melakukan *logout* |
| 7. | Sistem dapat menampilkan halaman beranda beserta *banner*, kategori, produk, *brand*, dan FAQ |
| 8. | Sistem dapat menampilkan pengumuman toko pada halaman beranda |
| 9. | Sistem dapat melakukan pencarian produk |
| 10. | Sistem dapat menampilkan daftar produk |
| 11. | Sistem dapat menyaring daftar produk berdasarkan kategori, *brand*, dan harga |
| 12. | Sistem dapat menampilkan detail produk |
| 13. | Sistem dapat menampilkan harga grosir produk berdasarkan kuantitas pembelian |
| 14. | Sistem dapat menampilkan ulasan pelanggan pada halaman detail produk |
| 15. | Sistem dapat menambahkan produk ke keranjang belanja |
| 16. | Sistem dapat mengubah kuantitas item pada keranjang belanja |
| 17. | Sistem dapat menghapus item pada keranjang belanja |
| 18. | Sistem dapat membuat pesanan dengan tipe ambil di toko (*pickup*) |
| 19. | Sistem dapat membuat pesanan dengan tipe pengiriman (*delivery*) |
| 20. | Sistem dapat memilih metode pembayaran Transfer Bank atau QRIS |
| 21. | Sistem dapat menerapkan diskon pembelian pertama secara otomatis |
| 22. | Sistem dapat menampilkan daftar pesanan pelanggan |
| 23. | Sistem dapat menampilkan detail pesanan pelanggan |
| 24. | Sistem dapat mengunggah bukti pembayaran pada halaman detail pesanan |
| 25. | Sistem dapat membatalkan pesanan yang belum diproses |
| 26. | Sistem dapat melakukan pemesanan ulang dari pesanan sebelumnya |
| 27. | Sistem dapat memberikan ulasan dan *rating* produk setelah pesanan selesai |
| 28. | Sistem dapat menampilkan profil pelanggan |
| 29. | Sistem dapat mengedit data profil pelanggan |
| 30. | Sistem dapat mengganti foto profil pelanggan |
| 31. | Sistem dapat menambah alamat pengiriman pelanggan |
| 32. | Sistem dapat mengedit alamat pengiriman pelanggan |
| 33. | Sistem dapat menghapus alamat pengiriman pelanggan |
| 34. | Sistem dapat mengatur alamat pengiriman sebagai *default* |
| 35. | Sistem dapat mengubah kata sandi pelanggan |
| 36. | Sistem dapat mengganti bahasa antarmuka aplikasi |
| 37. | Sistem dapat menampilkan *dashboard* admin beserta statistik penjualan dan ringkasan data |
| 38. | Sistem dapat menampilkan grafik penjualan bulanan pada *dashboard* admin |
| 39. | Sistem dapat menampilkan daftar produk pada halaman admin |
| 40. | Sistem dapat menambahkan produk baru |
| 41. | Sistem dapat menampilkan detail produk pada halaman admin |
| 42. | Sistem dapat mengedit data produk |
| 43. | Sistem dapat menghapus produk |
| 44. | Sistem dapat menampilkan daftar kategori produk |
| 45. | Sistem dapat menambahkan kategori produk baru |
| 46. | Sistem dapat mengedit data kategori produk |
| 47. | Sistem dapat menghapus kategori produk |
| 48. | Sistem dapat menampilkan daftar *brand* produk |
| 49. | Sistem dapat menambahkan *brand* produk baru |
| 50. | Sistem dapat mengedit data *brand* produk |
| 51. | Sistem dapat menghapus *brand* produk |
| 52. | Sistem dapat menampilkan daftar pesanan pada halaman admin |
| 53. | Sistem dapat menampilkan detail pesanan pada halaman admin |
| 54. | Sistem dapat memverifikasi bukti pembayaran pesanan |
| 55. | Sistem dapat menolak bukti pembayaran pesanan |
| 56. | Sistem dapat memproses pesanan yang telah terverifikasi |
| 57. | Sistem dapat menandai pesanan sebagai siap diambil |
| 58. | Sistem dapat menandai pesanan sebagai dalam pengiriman |
| 59. | Sistem dapat mengonfirmasi pengiriman dengan mengunggah foto bukti pengiriman |
| 60. | Sistem dapat menyelesaikan pesanan |
| 61. | Sistem dapat membatalkan pesanan oleh admin |
| 62. | Sistem dapat membuat pesanan baru atas nama pelanggan |
| 63. | Sistem dapat menampilkan daftar pengguna |
| 64. | Sistem dapat menampilkan detail pengguna |
| 65. | Sistem dapat mengedit data pengguna |
| 66. | Sistem dapat menampilkan daftar *banner* |
| 67. | Sistem dapat menambahkan *banner* baru |
| 68. | Sistem dapat mengedit data *banner* |
| 69. | Sistem dapat menghapus *banner* |
| 70. | Sistem dapat menampilkan daftar pengumuman toko |
| 71. | Sistem dapat menambahkan pengumuman toko baru |
| 72. | Sistem dapat mengedit data pengumuman toko |
| 73. | Sistem dapat menghapus pengumuman toko |
| 74. | Sistem dapat menampilkan daftar metode pembayaran toko |
| 75. | Sistem dapat menambahkan metode pembayaran toko baru |
| 76. | Sistem dapat mengedit data metode pembayaran toko |
| 77. | Sistem dapat menghapus metode pembayaran toko |
| 78. | Sistem dapat menampilkan daftar pengeluaran operasional toko |
| 79. | Sistem dapat menambahkan data pengeluaran baru |
| 80. | Sistem dapat mengedit data pengeluaran |
| 81. | Sistem dapat menghapus data pengeluaran |
| 82. | Sistem dapat menampilkan daftar distributor |
| 83. | Sistem dapat menambahkan distributor baru |
| 84. | Sistem dapat menampilkan detail distributor |
| 85. | Sistem dapat mengedit data distributor |
| 86. | Sistem dapat menghapus distributor |
| 87. | Sistem dapat menampilkan pengaturan toko |
| 88. | Sistem dapat mengedit pengaturan toko |

---

### 3.2.2. Kebutuhan Non Fungsional

Berdasarkan hasil pengumpulan informasi terkait sistem *e-commerce* Toko Langgananku, penulis melakukan analisis untuk mendapatkan kebutuhan non fungsional sistem dengan hasil sebagai berikut.

**Tabel 3.2** Kebutuhan Non Fungsional Sistem *E-Commerce* Toko Langgananku

| No. | Kebutuhan Non Fungsionalitas |
|:---:|---|
| 1. | Sistem dapat diakses selama 24 jam. |
| 2. | Sistem harus dirancang untuk dapat menangani peningkatan jumlah pengguna dan data seiring berkembangnya waktu tanpa menurunkan kinerja. |
| 3. | Sistem harus mudah untuk dipelihara dan dikembangkan lebih lanjut. |
| 4. | Sistem harus kompatibel dengan berbagai *browser*. |
| 5. | Sistem harus mendukung integrasi dengan sistem lain yang relevan, seperti sistem pembayaran dan API eksternal untuk validasi data pengguna atau pesanan. |
