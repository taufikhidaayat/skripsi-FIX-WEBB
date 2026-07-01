# OUTLINE ACTIVITY DIAGRAM DAN SEQUENCE DIAGRAM
# Sistem E-Commerce Platform


## A. PENGERTIAN ACTIVITY DIAGRAM

Activity diagram adalah salah satu jenis diagram dalam Unified Modeling Language (UML) yang digunakan untuk memodelkan alur kerja (workflow) atau aktivitas dalam suatu proses bisnis maupun sistem perangkat lunak. Diagram ini menggambarkan urutan langkah-langkah yang dilakukan oleh aktor (pengguna atau sistem) dari awal hingga akhir suatu proses, termasuk percabangan keputusan (decision), alur paralel, serta kondisi-kondisi yang menentukan arah jalannya proses. Dalam konteks pengembangan sistem e-commerce ini, activity diagram digunakan untuk memvisualisasikan alur interaksi antara Customer, Admin, Sistem, dan Database pada setiap fitur yang tersedia. Diagram ini membantu pengembang dan pemangku kepentingan memahami bagaimana setiap proses bisnis berjalan secara keseluruhan, mulai dari tindakan awal yang dilakukan pengguna hingga respons akhir yang diberikan oleh sistem.


## B. PENGERTIAN SEQUENCE DIAGRAM

Sequence diagram adalah jenis diagram dalam UML yang menggambarkan interaksi antar objek atau komponen dalam suatu sistem berdasarkan urutan waktu. Diagram ini menunjukkan bagaimana pesan (message) dikirim dan diterima antara objek-objek yang terlibat dalam suatu proses, mulai dari tampilan antarmuka pengguna (view), pengendali logika (controller), layanan bisnis (service), hingga basis data (database). Dalam sistem e-commerce ini, sequence diagram menggunakan konvensi penamaan sebagai berikut: huruf "v" merujuk pada komponen View atau antarmuka pengguna (contoh: vLogin, vProductList), huruf "c" merujuk pada Controller yang menangani permintaan HTTP (contoh: cAuth, cOrder), dan huruf "s" merujuk pada Service yang memproses logika bisnis (contoh: sAuth, sOrder). Sequence diagram memberikan gambaran teknis yang lebih detail dibandingkan activity diagram, karena menunjukkan alur komunikasi antar komponen arsitektur sistem secara berurutan, termasuk endpoint API yang digunakan, query basis data yang dieksekusi, serta penanganan kondisi alternatif (alternative flow) seperti validasi gagal atau data tidak ditemukan.


---


## C. DAFTAR ACTIVITY DIAGRAM

Berikut adalah daftar seluruh activity diagram yang terdapat pada sistem e-commerce beserta penjelasan singkat mengenai alur proses masing-masing diagram.

### Modul 1: Autentikasi dan Manajemen Akun

**Gambar 3.1 Activity Diagram: Login (Customer)**
Diagram ini menggambarkan alur proses customer dalam melakukan login ke sistem. Proses dimulai saat customer membuka halaman login dan memasukkan email serta password. Sistem memvalidasi input, memeriksa keberadaan email di database, memverifikasi kesesuaian password, memeriksa status verifikasi akun, serta memeriksa status aktif akun. Apabila seluruh validasi berhasil, sistem membuat JWT token, menyimpannya di cookie, dan mengarahkan customer ke halaman utama.

**Gambar 3.2 Activity Diagram: Login (Admin)**
Diagram ini menggambarkan alur proses admin dalam melakukan login ke halaman CMS. Proses serupa dengan login customer, namun terdapat pemeriksaan tambahan terhadap role akun. Hanya pengguna dengan role admin yang diperkenankan mengakses dashboard CMS. Sistem membuat JWT token dan menyimpannya di cookie setelah validasi berhasil.

**Gambar 3.3 Activity Diagram: Registrasi**
Diagram ini menggambarkan alur proses registrasi akun customer baru. Customer mengisi formulir registrasi yang mencakup nama, email, password, nomor telepon, tanggal lahir, jenis kelamin, dan alamat. Sistem memvalidasi data, memeriksa keunikan email, menyimpan data pengguna baru dengan status belum terverifikasi, membuat token verifikasi, dan mengirimkan email verifikasi kepada customer.

**Gambar 3.4 Activity Diagram: Verifikasi Email**
Diagram ini menggambarkan alur proses verifikasi email setelah customer melakukan registrasi. Customer mengklik tautan verifikasi yang diterima melalui email. Sistem memvalidasi token beserta masa berlakunya. Apabila token valid, status akun diperbarui menjadi terverifikasi dan customer diarahkan ke halaman login.

**Gambar 3.5 Activity Diagram: Logout (Customer)**
Diagram ini menggambarkan alur proses logout yang dilakukan oleh customer. Sistem menghapus JWT token dari cookie, menghapus sesi pengguna, dan mengarahkan customer kembali ke halaman login.

**Gambar 3.6 Activity Diagram: Logout (Admin)**
Diagram ini menggambarkan alur proses logout yang dilakukan oleh admin pada halaman CMS. Sistem menghapus JWT token dari cookie, menghapus sesi admin, dan mengarahkan admin kembali ke halaman login CMS.

**Gambar 3.7 Activity Diagram: Reset Password**
Diagram ini menggambarkan alur proses reset password yang dilakukan customer ketika lupa kata sandi. Customer memasukkan alamat email, sistem memeriksa keberadaan email di database, membuat token reset password, dan mengirimkan tautan reset ke email customer. Setelah mengklik tautan, customer memasukkan password baru. Sistem memvalidasi token dan memperbarui password di database.


### Modul 2: Produk - Sisi Customer

**Gambar 3.8 Activity Diagram: Melihat Daftar Produk**
Diagram ini menggambarkan alur proses customer dalam melihat daftar produk yang tersedia. Sistem mengambil data produk dari database dan menampilkannya. Customer dapat memfilter produk berdasarkan kategori, brand, atau rentang harga. Sistem menampilkan hasil dengan pagination.

**Gambar 3.9 Activity Diagram: Mencari Produk**
Diagram ini menggambarkan alur proses customer dalam mencari produk menggunakan kolom pencarian. Customer memasukkan kata kunci pencarian, sistem mengirimkan permintaan ke database, dan menampilkan hasil pencarian yang sesuai atau pesan produk tidak ditemukan.

**Gambar 3.10 Activity Diagram: Melihat Detail Produk**
Diagram ini menggambarkan alur proses customer dalam melihat detail informasi produk. Sistem menampilkan nama, harga, stok, foto, deskripsi, kategori, brand, dan rating. Sistem juga memeriksa ketersediaan diskon, harga grosir, serta ketersediaan stok produk.

**Gambar 3.11 Activity Diagram: Melihat Rating dan Review Produk**
Diagram ini menggambarkan alur proses customer dalam melihat rating dan ulasan produk. Sistem mengambil data review dari database dan menampilkan rata-rata rating beserta daftar ulasan. Customer dapat memfilter ulasan berdasarkan jumlah bintang tertentu.


### Modul 3: Keranjang Belanja

**Gambar 3.12 Activity Diagram: Menambahkan Produk ke Keranjang**
Diagram ini menggambarkan alur proses customer dalam menambahkan produk ke keranjang belanja. Sistem memeriksa status login customer dan kecukupan stok. Apabila produk sudah ada di keranjang, database memperbarui jumlahnya. Jika belum ada, database menyimpan item baru.

**Gambar 3.13 Activity Diagram: Mengubah Jumlah Produk di Keranjang**
Diagram ini menggambarkan alur proses customer dalam mengubah jumlah produk di keranjang belanja. Sistem memvalidasi jumlah yang dimasukkan, memeriksa kecukupan stok, memperbarui jumlah item, dan menghitung ulang total harga.

**Gambar 3.14 Activity Diagram: Menghapus Produk dari Keranjang**
Diagram ini menggambarkan alur proses customer dalam menghapus produk dari keranjang belanja. Setelah customer mengkonfirmasi penghapusan, database menghapus item dan sistem menghitung ulang total harga.


### Modul 4: Pemesanan - Customer

**Gambar 3.15 Activity Diagram: Melakukan Checkout dan Membuat Pesanan**
Diagram ini menggambarkan alur proses customer dalam melakukan checkout dan membuat pesanan. Customer memilih tipe pesanan (pickup atau delivery). Untuk pesanan delivery, sistem menghitung jarak pengiriman, memeriksa jangkauan area, dan memeriksa minimum pembelian. Customer memilih metode pembayaran dan mengkonfirmasi pesanan. Sistem membuat pesanan baru, mengurangi stok produk, dan menghapus item dari keranjang.

**Gambar 3.16 Activity Diagram: Melihat Daftar Pesanan (Customer)**
Diagram ini menggambarkan alur proses customer dalam melihat daftar pesanannya. Sistem menampilkan daftar pesanan yang mencakup ID pesanan, tanggal, status, dan total harga. Customer dapat memfilter pesanan berdasarkan status.

**Gambar 3.17 Activity Diagram: Melihat Detail Pesanan (Customer)**
Diagram ini menggambarkan alur proses customer dalam melihat detail sebuah pesanan. Sistem menampilkan item pesanan, jumlah, harga, status, riwayat perubahan status, serta bukti pembayaran atau instruksi pembayaran.

**Gambar 3.18 Activity Diagram: Membatalkan Pesanan (Customer)**
Diagram ini menggambarkan alur proses customer dalam membatalkan pesanan. Pembatalan hanya dapat dilakukan pada pesanan berstatus PENDING dengan pembayaran UNPAID. Setelah konfirmasi, database memperbarui status menjadi CANCELLED dan mengembalikan stok produk.


### Modul 5: Pembayaran

**Gambar 3.19 Activity Diagram: Melakukan Pembayaran (Transfer Bank / QRIS)**
Diagram ini menggambarkan alur proses customer dalam melakukan pembayaran melalui transfer bank atau QRIS. Sistem menampilkan instruksi pembayaran berupa nomor rekening atau kode QR. Customer mengunggah foto bukti pembayaran. Sistem memvalidasi format file, menyimpan bukti, dan memperbarui status pembayaran menjadi PENDING menunggu verifikasi admin.

**Gambar 3.20 Activity Diagram: Memverifikasi Pembayaran (Admin)**
Diagram ini menggambarkan alur proses admin dalam memverifikasi pembayaran yang masuk. Admin memeriksa bukti pembayaran. Apabila valid, status pembayaran diperbarui menjadi CONFIRMED dan status pesanan menjadi PAID. Apabila tidak valid, admin memasukkan alasan penolakan dan status diperbarui menjadi REJECTED.


### Modul 6: Pengiriman dan Status Pesanan

**Gambar 3.21 Activity Diagram: Melihat Status Pesanan (Customer)**
Diagram ini menggambarkan alur proses customer dalam melihat status pesanan secara real-time. Sistem menampilkan status terkini beserta timeline riwayat perubahan status. Apabila status pesanan sudah DELIVERED, sistem juga menampilkan foto bukti pengiriman.

**Gambar 3.22 Activity Diagram: Memproses dan Mengirim Pesanan (Admin)**
Diagram ini menggambarkan alur proses admin dalam memproses dan mengirim pesanan. Admin memproses pesanan berstatus PAID menjadi PROCESSING. Untuk pesanan bertipe pickup, admin menandai status menjadi READY FOR PICKUP. Untuk pesanan bertipe delivery, admin melakukan pengecekan pra-pengiriman dan menandai status menjadi ON DELIVERY.

**Gambar 3.23 Activity Diagram: Menandai Pesanan Terkirim dan Menyelesaikan (Admin)**
Diagram ini menggambarkan alur proses admin dalam menandai pesanan sebagai terkirim dan menyelesaikannya. Admin mengunggah foto bukti pengiriman, sistem menyimpan bukti dan memperbarui status menjadi DELIVERED. Selanjutnya admin menyelesaikan pesanan dengan memperbarui status menjadi COMPLETED.


### Modul 7: Profil dan Akun Customer

**Gambar 3.24 Activity Diagram: Melihat Profil Akun**
Diagram ini menggambarkan alur proses customer dalam melihat profil akun. Sistem memeriksa status login, mengambil data profil dari database, dan menampilkan nama, email, nomor telepon, tanggal lahir, jenis kelamin, serta foto profil.

**Gambar 3.25 Activity Diagram: Mengedit Profil**
Diagram ini menggambarkan alur proses customer dalam mengedit data profil akun. Sistem menampilkan formulir edit dengan data saat ini. Customer mengubah data yang diinginkan, sistem memvalidasi perubahan, dan database memperbarui data profil.

**Gambar 3.26 Activity Diagram: Mengganti Password**
Diagram ini menggambarkan alur proses customer dalam mengganti password akun. Customer memasukkan password lama beserta password baru dan konfirmasinya. Sistem memverifikasi kesesuaian password lama sebelum memperbarui password di database.


### Modul 8: Alamat Pengiriman - Customer

**Gambar 3.27 Activity Diagram: Melihat Daftar Alamat Pengiriman**
Diagram ini menggambarkan alur proses customer dalam melihat daftar alamat pengiriman yang tersimpan. Sistem menampilkan daftar alamat yang mencakup label, nama penerima, nomor telepon, alamat lengkap, dan status alamat default.

**Gambar 3.28 Activity Diagram: Mengelola Alamat Pengiriman**
Diagram ini menggambarkan alur proses customer dalam mengelola alamat pengiriman. Customer dapat menambah alamat baru dengan mengisi label, nama penerima, nomor telepon, alamat lengkap, dan koordinat lokasi. Customer juga dapat mengedit alamat yang sudah tersimpan atau menghapus alamat yang tidak diperlukan lagi.


### Modul 9: Ulasan Produk

**Gambar 3.29 Activity Diagram: Memberi Rating dan Review Produk**
Diagram ini menggambarkan alur proses customer dalam memberikan rating dan ulasan produk. Customer membuka detail pesanan berstatus COMPLETED dan memilih produk yang akan direview. Customer memilih rating bintang satu hingga lima dan menulis komentar. Sistem menyimpan ulasan dan memperbarui rata-rata rating produk.


### Modul 10: Manajemen Produk - Admin

**Gambar 3.30 Activity Diagram: Melihat Daftar Produk (Admin)**
Diagram ini menggambarkan alur proses admin dalam melihat daftar produk pada halaman manajemen produk. Sistem menampilkan data seluruh produk dengan pagination. Admin dapat mencari atau memfilter produk berdasarkan kata kunci tertentu.

**Gambar 3.31 Activity Diagram: Menambahkan Produk (Admin)**
Diagram ini menggambarkan alur proses admin dalam menambahkan produk baru. Admin mengisi formulir berupa nama, deskripsi, harga, stok, kategori, brand, satuan, dan berat produk, serta mengunggah foto produk. Sistem mengunggah foto ke Cloudinary dan menyimpan data produk baru ke database.

**Gambar 3.32 Activity Diagram: Mengedit Produk (Admin)**
Diagram ini menggambarkan alur proses admin dalam mengedit data produk yang sudah ada. Sistem menampilkan formulir edit dengan data saat ini. Admin mengubah data yang diperlukan, sistem memvalidasi perubahan, dan database memperbarui data produk.

**Gambar 3.33 Activity Diagram: Menghapus Produk (Admin)**
Diagram ini menggambarkan alur proses admin dalam menghapus produk dari sistem. Setelah admin mengkonfirmasi penghapusan, database menghapus data produk dan sistem menampilkan notifikasi penghapusan berhasil.


### Modul 11: Manajemen Kategori dan Brand - Admin

**Gambar 3.34 Activity Diagram: Mengelola Kategori**
Diagram ini menggambarkan alur proses admin dalam mengelola kategori produk. Admin dapat menambah kategori baru dengan mengisi nama dan deskripsi, mengedit kategori yang sudah ada, atau menghapus kategori. Sistem memeriksa duplikasi nama saat penambahan dan memeriksa apakah kategori masih digunakan oleh produk sebelum penghapusan.

**Gambar 3.35 Activity Diagram: Mengelola Brand**
Diagram ini menggambarkan alur proses admin dalam mengelola brand produk. Admin dapat menambah brand baru dengan mengisi nama, deskripsi, dan mengunggah logo. Sistem mengunggah logo ke Cloudinary. Admin juga dapat mengedit atau menghapus brand, dengan pemeriksaan apakah brand masih digunakan oleh produk sebelum penghapusan.


### Modul 12: Manajemen Pesanan - Admin

**Gambar 3.36 Activity Diagram: Melihat Daftar Pesanan (Admin)**
Diagram ini menggambarkan alur proses admin dalam melihat daftar seluruh pesanan. Sistem menampilkan data pesanan dengan pagination. Admin dapat memfilter pesanan berdasarkan status tertentu.

**Gambar 3.37 Activity Diagram: Melihat Detail Pesanan (Admin)**
Diagram ini menggambarkan alur proses admin dalam melihat detail sebuah pesanan. Sistem menampilkan data customer, item pesanan, harga, metode pembayaran, status, riwayat perubahan status, serta bukti pembayaran jika tersedia.

**Gambar 3.38 Activity Diagram: Membatalkan Pesanan (Admin)**
Diagram ini menggambarkan alur proses admin dalam membatalkan pesanan. Setelah admin mengkonfirmasi pembatalan, database memperbarui status pesanan menjadi CANCELLED, mengembalikan stok produk, dan menyimpan riwayat perubahan status.


### Modul 13: Manajemen Pengguna - Admin

**Gambar 3.39 Activity Diagram: Melihat Daftar Pengguna**
Diagram ini menggambarkan alur proses admin dalam melihat daftar pengguna terdaftar. Sistem menampilkan nama, email, status akun, dan tanggal pendaftaran. Admin dapat mencari pengguna tertentu menggunakan kata kunci pencarian.

**Gambar 3.40 Activity Diagram: Melihat Detail Pengguna**
Diagram ini menggambarkan alur proses admin dalam melihat detail informasi pengguna. Sistem menampilkan data lengkap pengguna yang mencakup nama, email, nomor telepon, alamat, status akun, dan tanggal pendaftaran.

**Gambar 3.41 Activity Diagram: Mengaktifkan atau Menonaktifkan Pengguna**
Diagram ini menggambarkan alur proses admin dalam mengaktifkan atau menonaktifkan akun pengguna. Sistem memeriksa status akun saat ini. Apabila akun aktif, admin dapat menonaktifkannya. Apabila akun tidak aktif, admin dapat mengaktifkannya kembali. Database memperbarui status isActive sesuai aksi yang dilakukan.


### Modul 14: Pengaturan Toko - Admin

**Gambar 3.42 Activity Diagram: Melihat Pengaturan Toko**
Diagram ini menggambarkan alur proses admin dalam melihat pengaturan toko. Sistem menampilkan nama toko, alamat, koordinat lokasi, radius pengiriman maksimal, minimum pembelian untuk delivery, dan persentase diskon pembelian pertama.

**Gambar 3.43 Activity Diagram: Mengedit Pengaturan Toko**
Diagram ini menggambarkan alur proses admin dalam mengedit pengaturan toko. Admin mengubah data pengaturan seperti nama toko, alamat, koordinat, radius pengiriman, minimum pembelian, dan diskon pembelian pertama. Sistem memvalidasi perubahan dan database memperbarui pengaturan.


### Modul 15: Manajemen Rekening Bank dan Pengumuman - Admin

**Gambar 3.44 Activity Diagram: Mengelola Rekening Bank**
Diagram ini menggambarkan alur proses admin dalam mengelola data rekening bank untuk pembayaran. Admin dapat menambah rekening baru dengan mengisi nama bank, nomor rekening, nama pemilik, dan opsional gambar QRIS. Admin juga dapat mengedit data rekening yang sudah ada atau menghapus rekening yang tidak diperlukan.

**Gambar 3.45 Activity Diagram: Mengelola Pengumuman**
Diagram ini menggambarkan alur proses admin dalam mengelola pengumuman pada sistem. Admin dapat menambah pengumuman baru dengan mengisi judul, isi, tanggal mulai, dan tanggal berakhir. Admin juga dapat mengedit pengumuman yang sudah ada atau menghapus pengumuman yang tidak diperlukan.


### Modul 16: Manajemen Pengeluaran dan Distributor - Admin

**Gambar 3.46 Activity Diagram: Mengelola Pengeluaran**
Diagram ini menggambarkan alur proses admin dalam mengelola data pengeluaran operasional toko. Admin dapat mencatat pengeluaran baru dengan mengisi nama, jumlah, harga satuan, tanggal transaksi, dan catatan. Sistem menghitung total harga secara otomatis. Admin juga dapat mengedit atau menghapus data pengeluaran yang sudah tercatat.

**Gambar 3.47 Activity Diagram: Mengelola Pembayaran Distributor**
Diagram ini menggambarkan alur proses admin dalam mengelola data pembayaran kepada distributor. Admin dapat mencatat pembayaran baru dengan mengisi nama distributor, tanggal transaksi, jumlah pembayaran, dan catatan. Admin juga dapat mengedit atau menghapus data pembayaran distributor.


### Modul 17: Laporan, Statistik, dan Media - Admin

**Gambar 3.48 Activity Diagram: Melihat Dashboard Statistik**
Diagram ini menggambarkan alur proses admin dalam melihat dashboard statistik penjualan. Sistem menampilkan ringkasan statistik berupa total produk, kategori, pengguna, pesanan, dan total pendapatan. Admin dapat melihat detail statistik lebih lanjut meliputi grafik penjualan bulanan, daftar produk terlaris, kategori terlaris, distribusi metode pembayaran, distribusi opsi pengiriman (pickup vs delivery), dan grafik pembayaran distributor bulanan.

**Gambar 3.49 Activity Diagram: Mengelola Banner**
Diagram ini menggambarkan alur proses admin dalam mengelola banner yang ditampilkan di halaman utama aplikasi customer. Admin dapat menambah banner baru dengan mengisi nama, deskripsi, urutan tampil, tipe link, nilai link tujuan, dan mengunggah gambar. Admin juga dapat mengedit data banner, menghapus banner, serta melihat gambar banner dalam modal.


---


## D. DAFTAR SEQUENCE DIAGRAM

Berikut adalah daftar seluruh sequence diagram yang terdapat pada sistem e-commerce beserta penjelasan singkat mengenai alur interaksi antar komponen pada masing-masing diagram.

### Modul 1: Autentikasi dan Manajemen Akun

**Gambar 3.1 Sequence Diagram: Login (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan login. Customer memasukkan email dan password pada vLogin. vLogin meneruskan permintaan ke cAuth melalui endpoint POST /api/user/login. cAuth mendelegasikan validasi ke sAuth yang melakukan query ke Database. sAuth memverifikasi password menggunakan bcrypt, memeriksa status verifikasi dan keaktifan akun, membuat JWT token, memperbarui waktu login terakhir, dan mengembalikan token untuk disimpan sebagai cookie.

**Gambar 3.2 Sequence Diagram: Login (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin melakukan login ke CMS. Proses serupa dengan login customer, namun sAuth secara khusus memeriksa apakah role pengguna adalah ADMIN. JWT token disimpan sebagai cookie dengan nama cms_token dan admin diarahkan ke halaman dashboard CMS.

**Gambar 3.3 Sequence Diagram: Registrasi Akun**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan registrasi. vRegister mengirimkan data ke cUser melalui endpoint POST /api/user/register. sUser melakukan validasi format data, memeriksa keunikan email, melakukan hash password menggunakan bcrypt, membuat token verifikasi berupa UUID, menyimpan data ke Database, dan mengirimkan email verifikasi melalui Email Service.

**Gambar 3.4 Sequence Diagram: Verifikasi Email**
Diagram ini menggambarkan interaksi antar komponen saat customer memverifikasi email. vVerifyEmail mengirimkan token ke cUser melalui endpoint GET /api/user/verify. sUser mencari data pengguna berdasarkan token di Database, memeriksa masa berlaku token, dan memperbarui status isVerified menjadi true.

**Gambar 3.5 Sequence Diagram: Logout (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan logout. vHeader mengirimkan permintaan ke cAuth melalui endpoint POST /api/user/logout. sAuth memperbarui waktu logout terakhir di Database, kemudian sistem menghapus cookie token dari browser.

**Gambar 3.6 Sequence Diagram: Logout (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin melakukan logout dari CMS. Proses identik dengan logout customer, namun dijalankan pada antarmuka CMS dan menghapus cookie cms_token.

**Gambar 3.7 Sequence Diagram: Reset Password**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan reset password. Proses terdiri dari dua tahap: permintaan reset melalui vForgotPassword (POST /api/user/forgot-password) yang menghasilkan token reset dan pengiriman email, serta konfirmasi reset melalui vResetPassword (POST /api/user/reset-password) yang memvalidasi token dan memperbarui password di Database.


### Modul 2: Produk - Sisi Customer

**Gambar 3.8 Sequence Diagram: Melihat Daftar Produk**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat daftar produk. vProductList mengirimkan permintaan ke cProduct melalui endpoint GET /product dengan parameter pagination dan filter. sProduct melakukan query ke Database dengan kondisi filter yang diterapkan dan mengembalikan data produk beserta informasi pagination.

**Gambar 3.9 Sequence Diagram: Mencari Produk**
Diagram ini menggambarkan interaksi antar komponen saat customer mencari produk. vSearchModal mengirimkan kata kunci pencarian ke cProduct melalui endpoint GET /product dengan parameter search. sProduct melakukan query pencarian berdasarkan nama produk di Database dan mengembalikan hasil pencarian.

**Gambar 3.10 Sequence Diagram: Melihat Detail Produk**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat detail produk. vProductDetail mengirimkan permintaan ke cProduct melalui endpoint GET /product/:id. sProduct mengambil data produk lengkap dari Database termasuk informasi kategori, brand, harga diskon, harga grosir, dan review terkait.

**Gambar 3.11 Sequence Diagram: Melihat Rating dan Review Produk**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat rating dan review produk. vReviewSection mengirimkan permintaan ke cProduct melalui endpoint GET /product/:id/reviews dengan parameter pagination dan filter rating. sProduct mengambil data review dari Database beserta distribusi rating per bintang.


### Modul 3: Keranjang Belanja

**Gambar 3.12 Sequence Diagram: Menambahkan Produk ke Keranjang**
Diagram ini menggambarkan interaksi antar komponen saat customer menambahkan produk ke keranjang. vProductDetail mengirimkan permintaan ke cCart melalui endpoint POST /cart. sCart memeriksa ketersediaan stok dan apakah produk sudah ada di keranjang. Jika sudah ada, jumlah diperbarui. Jika belum, item baru disimpan ke Database.

**Gambar 3.13 Sequence Diagram: Mengubah Jumlah Item Keranjang**
Diagram ini menggambarkan interaksi antar komponen saat customer mengubah jumlah item di keranjang. vCart mengirimkan permintaan ke cCart melalui endpoint PUT /cart/:id. sCart memvalidasi jumlah baru, memeriksa ketersediaan stok, dan memperbarui jumlah item di Database.

**Gambar 3.14 Sequence Diagram: Menghapus Item dari Keranjang**
Diagram ini menggambarkan interaksi antar komponen saat customer menghapus item dari keranjang. vCart mengirimkan permintaan ke cCart melalui endpoint DELETE /cart/:id. sCart menghapus item dari Database dan sistem menghitung ulang total harga keranjang.


### Modul 4: Pemesanan - Customer

**Gambar 3.15 Sequence Diagram: Checkout dan Membuat Pesanan**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan checkout. vCart mengirimkan data pesanan ke cOrder melalui endpoint POST /orders. sOrder memvalidasi data pesanan, menghitung harga menggunakan product pricing utility, memvalidasi jarak pengiriman untuk tipe delivery, memeriksa kelayakan diskon pembelian pertama, mengurangi stok produk, menyimpan data pesanan dan item pesanan ke Database, serta menghapus item dari keranjang.

**Gambar 3.16 Sequence Diagram: Melihat Daftar Pesanan (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat daftar pesanannya. vOrderList mengirimkan permintaan ke cOrder melalui endpoint GET /orders/user. sOrder mengambil data pesanan milik customer dari Database, memeriksa pesanan yang sudah kadaluarsa (lebih dari 24 jam dengan status PENDING dan UNPAID), dan mengembalikan data pesanan beserta jumlah per status.

**Gambar 3.17 Sequence Diagram: Melihat Detail Pesanan (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat detail pesanan. vOrderDetail mengirimkan permintaan ke cOrder melalui endpoint GET /orders/:id. sOrder mengambil data detail pesanan dari Database termasuk item, pembayaran, dan riwayat perubahan status.

**Gambar 3.18 Sequence Diagram: Membatalkan Pesanan (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer membatalkan pesanan. vOrderDetail mengirimkan permintaan ke cOrder melalui endpoint PUT /orders/cancel/:id. sOrder memeriksa apakah status pembayaran masih UNPAID, memperbarui status pesanan menjadi CANCELLED, mengembalikan stok produk, dan menyimpan riwayat perubahan status ke Database dalam satu transaksi atomik.


### Modul 5: Pembayaran

**Gambar 3.19 Sequence Diagram: Pembayaran Transfer Bank / QRIS**
Diagram ini menggambarkan interaksi antar komponen saat customer melakukan pembayaran. vPaymentInfo mengirimkan bukti pembayaran ke cPayment melalui endpoint POST /payments dalam format multipart/form-data. sPayment mengunggah file bukti ke Cloudinary, menyimpan data pembayaran ke Database, dan memperbarui status pembayaran menjadi PENDING.

**Gambar 3.20 Sequence Diagram: Verifikasi Pembayaran (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin memverifikasi pembayaran. vOrderWizard mengirimkan permintaan ke cPayment melalui endpoint PUT /payments/verify-payment/:id atau PUT /payments/reject-payment/:id. sPayment memperbarui status pembayaran menjadi CONFIRMED atau REJECTED. Apabila dikonfirmasi, status pesanan juga diperbarui menjadi PAID.


### Modul 6: Pengiriman dan Status Pesanan

**Gambar 3.21 Sequence Diagram: Melihat Status Pesanan (Customer)**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat status pesanan. vOrderDetail mengirimkan permintaan ke cOrder melalui endpoint GET /orders/:id. sOrder mengambil data status terkini beserta riwayat perubahan status dari Database, termasuk URL bukti pengiriman apabila pesanan sudah berstatus DELIVERED.

**Gambar 3.22 Sequence Diagram: Memproses dan Mengirim Pesanan (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin memproses pesanan. vOrderWizard mengirimkan permintaan bertahap ke cOrder melalui endpoint PUT /orders/mark-as-processing/:id, PUT /orders/mark-as-ready-for-pickup/:id (untuk pickup), atau PUT /orders/mark-as-on-delivery/:id (untuk delivery). Setiap perubahan status dicatat dalam riwayat pesanan di Database.

**Gambar 3.23 Sequence Diagram: Menandai Terkirim dan Menyelesaikan (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin menandai pesanan sebagai terkirim dan menyelesaikannya. vOrderWizard mengirimkan foto bukti pengiriman ke cOrder melalui endpoint PUT /orders/mark-as-delivered/:id dalam format multipart/form-data. sOrder mengunggah foto ke Cloudinary, menyimpan URL dan waktu pengiriman, kemudian memperbarui status menjadi DELIVERED. Selanjutnya admin mengirimkan permintaan PUT /orders/mark-as-done/:id untuk memperbarui status menjadi COMPLETED.


### Modul 7: Profil dan Akun Customer

**Gambar 3.24 Sequence Diagram: Melihat Profil Akun**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat profil akun. vProfile mengirimkan permintaan ke cUser melalui endpoint GET /user/profile. sUser mengambil data profil dari Database dan mengembalikan informasi lengkap pengguna.

**Gambar 3.25 Sequence Diagram: Mengedit Profil**
Diagram ini menggambarkan interaksi antar komponen saat customer mengedit profil. vProfile mengirimkan data perubahan ke cUser melalui endpoint PUT /user/profile. sUser memvalidasi data, memperbarui profil di Database, dan mengembalikan data profil terbaru.

**Gambar 3.26 Sequence Diagram: Mengganti Password**
Diagram ini menggambarkan interaksi antar komponen saat customer mengganti password. vPasswordSection mengirimkan permintaan ke cUser melalui endpoint PUT /user/change-password. sUser memverifikasi password lama menggunakan bcrypt, melakukan hash pada password baru, dan memperbarui password di Database.

**Gambar 3.27 Sequence Diagram: Melihat Daftar Alamat**
Diagram ini menggambarkan interaksi antar komponen saat customer melihat daftar alamat pengiriman. vAddressSection mengirimkan permintaan ke cUser melalui endpoint GET /user/addresses. sUser mengambil data seluruh alamat milik customer dari Database dan mengembalikannya beserta informasi label, koordinat, dan status default.

**Gambar 3.28 Sequence Diagram: Mengelola Alamat**
Diagram ini menggambarkan interaksi antar komponen saat customer mengelola alamat pengiriman. Proses mencakup tiga operasi: menambah alamat baru melalui endpoint POST /user/addresses, mengedit alamat melalui endpoint PUT /user/addresses/:id, dan menghapus alamat melalui endpoint DELETE /user/addresses/:id. Setiap operasi divalidasi oleh sUser sebelum dieksekusi ke Database.


### Modul 8: Ulasan Produk

**Gambar 3.29 Sequence Diagram: Memberi Rating dan Review**
Diagram ini menggambarkan interaksi antar komponen saat customer memberikan rating dan ulasan produk. vReviewModal mengirimkan data review ke cProduct melalui endpoint POST /product/:id/rating. sProduct memvalidasi bahwa pesanan berstatus COMPLETED dan item belum pernah direview, menyimpan rating dan komentar ke Database, memperbarui status isReviewed pada order item, serta menghitung ulang rata-rata rating dan jumlah rating produk.


### Modul 9: Manajemen Produk - Admin

**Gambar 3.30 Sequence Diagram: Melihat Daftar Produk (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat daftar produk. vProductList mengirimkan permintaan ke cProduct melalui endpoint GET /product dengan parameter pagination, search, dan sorting. sProduct melakukan query ke Database dan mengembalikan data produk beserta informasi kategori dan brand.

**Gambar 3.31 Sequence Diagram: Menambahkan Produk (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin menambahkan produk baru. vAddProduct mengirimkan data produk dalam format multipart/form-data ke cProduct melalui endpoint POST /product. sProduct memvalidasi data menggunakan Zod schema, mengunggah gambar ke Cloudinary, dan menyimpan data produk baru ke Database termasuk informasi harga grosir dan diskon.

**Gambar 3.32 Sequence Diagram: Mengedit Produk (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin mengedit produk. vUpdateProduct mengirimkan data perubahan ke cProduct melalui endpoint PUT /product/:id. sProduct mengambil data produk existing, memvalidasi perubahan, mengunggah gambar baru ke Cloudinary jika ada, dan memperbarui data produk di Database.

**Gambar 3.33 Sequence Diagram: Menghapus Produk (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin menghapus produk. vProductList mengirimkan permintaan ke cProduct melalui endpoint DELETE /product/:id. sProduct menghapus data produk dari Database dan mengembalikan konfirmasi penghapusan.


### Modul 10: Manajemen Kategori dan Brand - Admin

**Gambar 3.34 Sequence Diagram: Mengelola Kategori**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola kategori produk. Proses mencakup tiga operasi: menambah kategori melalui endpoint POST /categories, mengedit kategori melalui endpoint PUT /categories/:id, dan menghapus kategori melalui endpoint DELETE /categories/:id. sCategory memeriksa duplikasi nama saat penambahan dan memeriksa apakah kategori masih digunakan oleh produk sebelum penghapusan.

**Gambar 3.35 Sequence Diagram: Mengelola Brand**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola brand produk. Proses mencakup tiga operasi: menambah brand dengan upload logo ke Cloudinary, mengedit brand, dan menghapus brand dengan pemeriksaan penggunaan oleh produk. Setiap operasi divalidasi oleh sBrand sebelum dieksekusi ke Database.


### Modul 11: Manajemen Pesanan - Admin

**Gambar 3.36 Sequence Diagram: Melihat Daftar Pesanan (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat daftar pesanan. vOrderList mengirimkan permintaan ke cOrder melalui endpoint GET /orders dengan parameter pagination, filter status pesanan, status pembayaran, metode pembayaran, dan sorting. sOrder melakukan query ke Database dan mengembalikan data pesanan beserta informasi pengguna.

**Gambar 3.37 Sequence Diagram: Melihat Detail Pesanan (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat detail pesanan. vDetailOrder mengirimkan permintaan ke cOrder melalui endpoint GET /orders/:id dan GET /orders/items/:id. sOrder mengambil data lengkap pesanan dari Database termasuk data customer, item pesanan, pembayaran, bukti pengiriman, dan riwayat perubahan status.

**Gambar 3.38 Sequence Diagram: Membatalkan Pesanan (Admin)**
Diagram ini menggambarkan interaksi antar komponen saat admin membatalkan pesanan. vOrderWizard mengirimkan permintaan ke cOrder melalui endpoint PUT /orders/cancel/:id. sOrder memperbarui status pesanan menjadi CANCELLED, mengembalikan stok produk, dan menyimpan riwayat perubahan status dengan keterangan "Cancelled by admin" ke Database.


### Modul 12: Manajemen Pengguna - Admin

**Gambar 3.39 Sequence Diagram: Melihat Daftar Pengguna**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat daftar pengguna. vUserList mengirimkan permintaan ke cUser melalui endpoint GET /user dengan parameter pagination dan search. sUser melakukan query ke Database dan mengembalikan data pengguna beserta informasi role dan status akun.

**Gambar 3.40 Sequence Diagram: Melihat Detail Pengguna**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat detail pengguna. vUserList mengirimkan permintaan ke cUser melalui endpoint GET /user/:id. sUser mengambil data lengkap pengguna dari Database dan mengembalikan informasi profil, status akun, dan riwayat aktivitas.

**Gambar 3.41 Sequence Diagram: Mengaktifkan / Menonaktifkan Pengguna**
Diagram ini menggambarkan interaksi antar komponen saat admin mengubah status pengguna. vUpdateUser mengirimkan permintaan ke cUser melalui endpoint PUT /user/:id. sUser memvalidasi bahwa admin tidak mengubah role dirinya sendiri, memperbarui status isActive di Database, dan mengembalikan data pengguna terbaru.


### Modul 13: Pengaturan Toko - Admin

**Gambar 3.42 Sequence Diagram: Melihat Pengaturan Toko**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat pengaturan toko. vStoreSettings mengirimkan permintaan ke cStoreSettings melalui endpoint GET /store-settings. sStoreSettings mengambil data pengaturan dari Database. Apabila belum ada data, sistem membuat pengaturan default secara otomatis.

**Gambar 3.43 Sequence Diagram: Mengedit Pengaturan Toko**
Diagram ini menggambarkan interaksi antar komponen saat admin mengedit pengaturan toko. vStoreSettings mengirimkan data perubahan ke cStoreSettings melalui endpoint PUT /store-settings. sStoreSettings memvalidasi data, memperbarui pengaturan di Database termasuk nama toko, alamat, koordinat, radius pengiriman, minimum pembelian, dan konfigurasi diskon pembelian pertama.


### Modul 14: Manajemen Rekening Bank dan Pengumuman - Admin

**Gambar 3.44 Sequence Diagram: Mengelola Rekening Bank**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola rekening bank. Proses mencakup tiga operasi: menambah rekening melalui endpoint POST /bank-account dengan opsional upload gambar QRIS ke Cloudinary, mengedit rekening melalui endpoint PUT /bank-account/:id, dan menghapus rekening melalui endpoint DELETE /bank-account/:id.

**Gambar 3.45 Sequence Diagram: Mengelola Pengumuman**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola pengumuman. Proses mencakup tiga operasi: menambah pengumuman melalui endpoint POST /announcements, mengedit pengumuman melalui endpoint PUT /announcements/:id, dan menghapus pengumuman melalui endpoint DELETE /announcements/:id. Setiap pengumuman memiliki tanggal mulai dan berakhir yang menentukan periode tampilnya.


### Modul 15: Manajemen Pengeluaran dan Distributor - Admin

**Gambar 3.46 Sequence Diagram: Mengelola Pengeluaran**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola data pengeluaran operasional. vExpenses mengirimkan permintaan ke cExpense dengan operasi CRUD melalui endpoint /expenses. sExpense memvalidasi input menggunakan Zod schema, melakukan kapitalisasi nama pengeluaran, menghitung total harga secara otomatis (jumlah dikali harga satuan), dan menyimpan data ke Database. Data pengeluaran digunakan untuk keperluan laporan keuangan.

**Gambar 3.47 Sequence Diagram: Mengelola Pembayaran Distributor**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola pembayaran distributor. vDistributors mengirimkan permintaan ke cDistributor dengan operasi CRUD melalui endpoint /distributors. sDistributor memvalidasi input, melakukan kapitalisasi nama distributor, dan mengelola data pembayaran di Database. Data pembayaran distributor diintegrasikan ke dalam laporan statistik bulanan pada dashboard admin.


### Modul 16: Laporan, Statistik, dan Media - Admin

**Gambar 3.48 Sequence Diagram: Melihat Dashboard Statistik**
Diagram ini menggambarkan interaksi antar komponen saat admin melihat dashboard statistik. vDashboard melakukan beberapa permintaan secara paralel ke cStatistics melalui berbagai endpoint: GET /statistics untuk statistik umum, GET /statistics/monthly-sales untuk penjualan bulanan, GET /statistics/top-selling-products untuk produk terlaris, GET /statistics/top-categories untuk kategori terlaris, GET /statistics/top-payment-methods untuk distribusi metode pembayaran, GET /statistics/top-delivery-options untuk distribusi opsi pengiriman, GET /statistics/monthly-distributor-payments untuk pembayaran distributor bulanan, dan GET /statistics/available-years untuk filter tahun. sStatistics mengeksekusi query agregasi ke Database dan mengembalikan data untuk ditampilkan dalam bentuk grafik dan tabel.

**Gambar 3.49 Sequence Diagram: Mengelola Banner**
Diagram ini menggambarkan interaksi antar komponen saat admin mengelola banner promosi. vBanner mengirimkan permintaan ke cMedia dengan operasi CRUD melalui endpoint /media. sMedia mengunggah gambar banner ke Cloudinary saat penambahan dan pengeditan, menyimpan data beserta URL gambar, tipe link navigasi, dan nilai link tujuan ke Database. Banner yang dikelola admin ditampilkan secara dinamis pada halaman utama aplikasi customer sebagai carousel promosi.


---


## E. TABEL RINGKASAN ACTIVITY DIAGRAM

| No | Activity Diagram | Aktor Utama | Modul |
|----|-----------------|-------------|-------|
| 1 | Login (Customer) | Customer | Autentikasi |
| 2 | Login (Admin) | Admin | Autentikasi |
| 3 | Registrasi | Customer | Autentikasi |
| 4 | Verifikasi Email | Customer | Autentikasi |
| 5 | Logout (Customer) | Customer | Autentikasi |
| 6 | Logout (Admin) | Admin | Autentikasi |
| 7 | Reset Password | Customer | Autentikasi |
| 8 | Melihat Daftar Produk | Customer | Produk |
| 9 | Mencari Produk | Customer | Produk |
| 10 | Melihat Detail Produk | Customer | Produk |
| 11 | Melihat Rating dan Review Produk | Customer | Produk |
| 12 | Menambahkan Produk ke Keranjang | Customer | Keranjang |
| 13 | Mengubah Jumlah Produk di Keranjang | Customer | Keranjang |
| 14 | Menghapus Produk dari Keranjang | Customer | Keranjang |
| 15 | Melakukan Checkout dan Membuat Pesanan | Customer | Pemesanan |
| 16 | Melihat Daftar Pesanan (Customer) | Customer | Pemesanan |
| 17 | Melihat Detail Pesanan (Customer) | Customer | Pemesanan |
| 18 | Membatalkan Pesanan (Customer) | Customer | Pemesanan |
| 19 | Melakukan Pembayaran (Transfer Bank / QRIS) | Customer | Pembayaran |
| 20 | Memverifikasi Pembayaran (Admin) | Admin | Pembayaran |
| 21 | Melihat Status Pesanan (Customer) | Customer | Pengiriman |
| 22 | Memproses dan Mengirim Pesanan (Admin) | Admin | Pengiriman |
| 23 | Menandai Pesanan Terkirim dan Menyelesaikan (Admin) | Admin | Pengiriman |
| 24 | Melihat Profil Akun | Customer | Profil |
| 25 | Mengedit Profil | Customer | Profil |
| 26 | Mengganti Password | Customer | Profil |
| 27 | Melihat Daftar Alamat Pengiriman | Customer | Alamat |
| 28 | Mengelola Alamat Pengiriman | Customer | Alamat |
| 29 | Memberi Rating dan Review Produk | Customer | Ulasan |
| 30 | Melihat Daftar Produk (Admin) | Admin | Manajemen Produk |
| 31 | Menambahkan Produk (Admin) | Admin | Manajemen Produk |
| 32 | Mengedit Produk (Admin) | Admin | Manajemen Produk |
| 33 | Menghapus Produk (Admin) | Admin | Manajemen Produk |
| 34 | Mengelola Kategori | Admin | Kategori & Brand |
| 35 | Mengelola Brand | Admin | Kategori & Brand |
| 36 | Melihat Daftar Pesanan (Admin) | Admin | Manajemen Pesanan |
| 37 | Melihat Detail Pesanan (Admin) | Admin | Manajemen Pesanan |
| 38 | Membatalkan Pesanan (Admin) | Admin | Manajemen Pesanan |
| 39 | Melihat Daftar Pengguna | Admin | Manajemen Pengguna |
| 40 | Melihat Detail Pengguna | Admin | Manajemen Pengguna |
| 41 | Mengaktifkan / Menonaktifkan Pengguna | Admin | Manajemen Pengguna |
| 42 | Melihat Pengaturan Toko | Admin | Pengaturan Toko |
| 43 | Mengedit Pengaturan Toko | Admin | Pengaturan Toko |
| 44 | Mengelola Rekening Bank | Admin | Rekening & Pengumuman |
| 45 | Mengelola Pengumuman | Admin | Rekening & Pengumuman |
| 46 | Mengelola Pengeluaran | Admin | Pengeluaran & Distributor |
| 47 | Mengelola Pembayaran Distributor | Admin | Pengeluaran & Distributor |
| 48 | Melihat Dashboard Statistik | Admin | Statistik & Media |
| 49 | Mengelola Banner | Admin | Statistik & Media |


## F. TABEL RINGKASAN SEQUENCE DIAGRAM

| No | Sequence Diagram | Aktor Utama | Modul |
|----|-----------------|-------------|-------|
| 1 | Login (Customer) | Customer | Autentikasi |
| 2 | Login (Admin) | Admin | Autentikasi |
| 3 | Registrasi Akun | Customer | Autentikasi |
| 4 | Verifikasi Email | Customer | Autentikasi |
| 5 | Logout (Customer) | Customer | Autentikasi |
| 6 | Logout (Admin) | Admin | Autentikasi |
| 7 | Reset Password | Customer | Autentikasi |
| 8 | Melihat Daftar Produk | Customer | Produk |
| 9 | Mencari Produk | Customer | Produk |
| 10 | Melihat Detail Produk | Customer | Produk |
| 11 | Melihat Rating & Review Produk | Customer | Produk |
| 12 | Menambahkan Produk ke Keranjang | Customer | Keranjang |
| 13 | Mengubah Jumlah Item Keranjang | Customer | Keranjang |
| 14 | Menghapus Item dari Keranjang | Customer | Keranjang |
| 15 | Checkout & Membuat Pesanan | Customer | Pemesanan |
| 16 | Melihat Daftar Pesanan (Customer) | Customer | Pemesanan |
| 17 | Melihat Detail Pesanan (Customer) | Customer | Pemesanan |
| 18 | Membatalkan Pesanan (Customer) | Customer | Pemesanan |
| 19 | Pembayaran Transfer Bank / QRIS | Customer | Pembayaran |
| 20 | Verifikasi Pembayaran (Admin) | Admin | Pembayaran |
| 21 | Melihat Status Pesanan (Customer) | Customer | Pengiriman |
| 22 | Memproses & Mengirim Pesanan (Admin) | Admin | Pengiriman |
| 23 | Menandai Terkirim & Menyelesaikan (Admin) | Admin | Pengiriman |
| 24 | Melihat Profil Akun | Customer | Profil |
| 25 | Mengedit Profil | Customer | Profil |
| 26 | Mengganti Password | Customer | Profil |
| 27 | Melihat Daftar Alamat | Customer | Alamat |
| 28 | Mengelola Alamat | Customer | Alamat |
| 29 | Memberi Rating & Review | Customer | Ulasan |
| 30 | Melihat Daftar Produk (Admin) | Admin | Manajemen Produk |
| 31 | Menambahkan Produk (Admin) | Admin | Manajemen Produk |
| 32 | Mengedit Produk (Admin) | Admin | Manajemen Produk |
| 33 | Menghapus Produk (Admin) | Admin | Manajemen Produk |
| 34 | Mengelola Kategori | Admin | Kategori & Brand |
| 35 | Mengelola Brand | Admin | Kategori & Brand |
| 36 | Melihat Daftar Pesanan (Admin) | Admin | Manajemen Pesanan |
| 37 | Melihat Detail Pesanan (Admin) | Admin | Manajemen Pesanan |
| 38 | Membatalkan Pesanan (Admin) | Admin | Manajemen Pesanan |
| 39 | Melihat Daftar Pengguna | Admin | Manajemen Pengguna |
| 40 | Melihat Detail Pengguna | Admin | Manajemen Pengguna |
| 41 | Mengaktifkan / Menonaktifkan Pengguna | Admin | Manajemen Pengguna |
| 42 | Melihat Pengaturan Toko | Admin | Pengaturan Toko |
| 43 | Mengedit Pengaturan Toko | Admin | Pengaturan Toko |
| 44 | Mengelola Rekening Bank | Admin | Rekening & Pengumuman |
| 45 | Mengelola Pengumuman | Admin | Rekening & Pengumuman |
| 46 | Mengelola Pengeluaran | Admin | Pengeluaran & Distributor |
| 47 | Mengelola Pembayaran Distributor | Admin | Pengeluaran & Distributor |
| 48 | Melihat Dashboard Statistik | Admin | Statistik & Media |
| 49 | Mengelola Banner | Admin | Statistik & Media |
