# Narasi Class Diagram — Versi Lengkap + Revisi (24 Kelas)

> **Catatan revisi.** Narasi lama hanya memuat **17 kelas (a–q)**. Setelah penambahan fitur revisi, Class Diagram kini berisi **24 kelas**, sehingga ditambahkan **7 kelas baru (r–x)**: `wishlists`, `pointTransactions`, `returns`, `reviewReports`, `productViews`, `searchQueries`, dan `emailLogs`. Tiga entri lama (a, g, k) juga dilengkapi satu anak-kalimat singkat agar konsisten dengan fitur poin loyalitas, penukaran poin, dan moderasi ulasan. Jumlah kelas pada narasi ini **sama dengan jumlah tabel pada RAT (24)**.
>
> **Cara pakai:** gantikan daftar a–q lama pada sub-bab Class Diagram (BAB III) dengan daftar a–x di bawah ini.

---

Dalam sistem e-commerce ini, class diagram digunakan untuk menggambarkan struktur sistem yang terdiri dari berbagai class dan hubungan antar class tersebut. Diagram ini membantu dalam merancang objek-objek yang akan digunakan dalam sistem serta interaksi antar objek tersebut. Di dalam sistem ini, terdapat beberapa class utama yang berperan dalam pengelolaan toko dan transaksi sebagai berikut.

a. **users**, yang berfungsi untuk mengelola informasi akun pelanggan maupun admin, seperti data pribadi, preferensi bahasa, status verifikasi, serta saldo poin loyalitas, serta kemampuan untuk melakukan registrasi, login, verifikasi email, reset kata sandi, dan pembaruan profil.

b. **userAddresses**, yang berfungsi untuk menyimpan daftar alamat pengiriman milik pelanggan, termasuk kemampuan untuk menambah, mengubah, menghapus, dan mengatur alamat sebagai default pengiriman.

c. **products**, yang berfungsi untuk mengelola data produk yang dijual, termasuk informasi harga reguler, harga diskon, harga grosir, stok, berat, dan kode produk, serta kemampuan untuk memperbarui stok dan menghitung harga berdasarkan kuantitas pembelian.

d. **categories**, yang berfungsi untuk menyimpan data kategori produk sebagai pengelompokan produk berdasarkan jenisnya, termasuk kemampuan untuk menambah, mengubah, dan menghapus kategori.

e. **brands**, yang berfungsi untuk menyimpan data brand atau merek produk beserta logo, termasuk kemampuan untuk menambah, mengubah, dan menghapus data brand.

f. **cartItems**, yang berfungsi untuk menyimpan data item yang ditambahkan pelanggan ke keranjang belanja sebelum melakukan pemesanan, termasuk kuantitas dan tipe harga yang digunakan.

g. **orders**, yang berfungsi untuk menyimpan data transaksi pesanan pelanggan secara lengkap, termasuk informasi tipe pesanan, metode pembayaran, status pesanan, data pengiriman, diskon pembelian pertama, serta penukaran poin sebagai potongan harga, serta kemampuan untuk memperbarui status pesanan di setiap tahapan prosesnya.

h. **orderItems**, yang berfungsi untuk menyimpan snapshot data produk pada saat pesanan dibuat, meliputi nama produk, harga saat pemesanan, kuantitas, subtotal, dan status ulasan produk.

i. **orderHistories**, yang berfungsi untuk mencatat riwayat perubahan status pesanan secara kronologis, termasuk informasi status, catatan, dan waktu perubahan tersebut terjadi.

j. **payments**, yang berfungsi untuk mengelola data pembayaran dari setiap pesanan, termasuk kemampuan untuk memverifikasi atau menolak bukti pembayaran yang diunggah oleh pelanggan.

k. **productRatings**, yang berfungsi untuk menyimpan data ulasan dan rating yang diberikan pelanggan terhadap produk setelah pesanan selesai, termasuk nilai bintang, komentar, status publikasi ulasan, pemberian poin loyalitas, serta status moderasi ulasan.

l. **bankAccounts**, yang berfungsi untuk menyimpan data rekening bank dan QRIS yang digunakan sebagai metode penerimaan pembayaran toko, termasuk kemampuan untuk menambah, mengubah, dan menghapus data rekening.

m. **media**, yang berfungsi untuk menyimpan data berkas media seperti gambar banner yang digunakan pada halaman beranda aplikasi pelanggan, termasuk informasi urutan tampil dan tautan yang dituju.

n. **storeSettings**, yang berfungsi untuk menyimpan konfigurasi operasional toko, seperti nama toko, koordinat lokasi, batas radius pengiriman, minimum pembelian untuk pengiriman, serta pengaturan diskon pembelian pertama.

o. **announcements**, yang berfungsi untuk mengelola pengumuman yang ditampilkan pada halaman beranda aplikasi pelanggan, termasuk kemampuan untuk mengatur periode aktif pengumuman.

p. **distributors**, yang berfungsi untuk mencatat data transaksi pembayaran kepada distributor sebagai bagian dari pencatatan keuangan operasional toko.

q. **expenses**, yang berfungsi untuk mencatat data pengeluaran operasional toko, termasuk informasi nama pengeluaran, kuantitas, harga satuan, total harga, dan tanggal transaksi.

r. **wishlists**, yang berfungsi untuk menyimpan daftar produk yang ditandai sebagai favorit oleh pelanggan untuk dibeli di kemudian hari, termasuk kemampuan untuk menambah dan menghapus produk dari daftar favorit.

s. **pointTransactions**, yang berfungsi untuk mencatat transaksi poin loyalitas pelanggan, baik poin yang diperoleh saat memberikan ulasan produk maupun poin yang ditukarkan sebagai potongan harga saat pemesanan, termasuk perhitungan saldo poin pelanggan.

t. **returns**, yang berfungsi untuk menyimpan data pengajuan retur produk oleh pelanggan pada pesanan yang telah selesai, termasuk informasi alasan retur, foto bukti, serta status penyelesaian dan penggantian produk oleh admin.

u. **reviewReports**, yang berfungsi untuk menyimpan data laporan terhadap ulasan produk yang dianggap tidak pantas, sebagai bagian dari proses moderasi ulasan yang dilakukan oleh admin.

v. **productViews**, yang berfungsi untuk mencatat data produk yang dilihat oleh pelanggan untuk keperluan analitik perilaku pengguna dan rekomendasi produk.

w. **searchQueries**, yang berfungsi untuk mencatat kata kunci pencarian yang dimasukkan pelanggan untuk keperluan analitik pencarian dan menampilkan pencarian populer.

x. **emailLogs**, yang berfungsi untuk mencatat riwayat pengiriman email sistem seperti email verifikasi akun dan reset kata sandi, termasuk tipe dan status pengiriman email tersebut.
