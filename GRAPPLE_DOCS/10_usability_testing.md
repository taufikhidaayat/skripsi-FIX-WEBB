# Usability Testing

> **Catatan:** Sesuaikan nomor tabel (Tabel 3.XX) dengan urutan tabel pada dokumen skripsi Anda.

---

## 3.5.2. *Usability Testing*

Pada penelitian ini, pengujian *usability* dilakukan terhadap dua kelompok pengguna, yaitu admin dan pelanggan, dengan skenario tugas yang disusun sesuai kebutuhan serta aktivitas masing-masing kelompok. Setiap partisipan diminta menyelesaikan tugas yang diberikan. Hasil pengujian ini menjadi dasar dalam menilai kemudahan penggunaan dan kualitas sistem.

---

**Tabel 3.31** Skenario *Usability Testing* Admin

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T1 | Login Admin | Pengguna berhasil masuk ke sistem sebagai admin | Anda membuka halaman *Login Admin* dan memasukkan alamat email serta kata sandi yang valid, kemudian mengklik tombol *Masuk*. Sistem memverifikasi kredensial dan mengarahkan Anda ke halaman *Dashboard*. |
| T2 | Melihat *Dashboard* | Pengguna berhasil melihat ringkasan statistik dan data toko | Anda membuka halaman *Dashboard* dan mengamati ringkasan statistik toko seperti total pendapatan, jumlah pesanan, pengguna aktif, dan grafik penjualan bulanan. Anda memfilter data berdasarkan tahun untuk melihat tren penjualan pada periode tertentu. |
| T3 | Menambah Produk Baru | Pengguna berhasil menambahkan data produk baru ke dalam sistem | Anda membuka halaman Manajemen Produk dari *sidebar* dan mengklik tombol *Tambah Produk*. Anda mengisi *form* dengan data produk baru seperti nama, harga, stok, kategori, merek, dan gambar produk, kemudian mengklik *Simpan*. Sistem menyimpan produk dan memperbarui daftar produk. |
| T4 | Mengedit Produk | Pengguna berhasil mengubah data produk yang sudah ada | Anda membuka halaman Manajemen Produk dari *sidebar* dan memilih produk yang ingin diubah. Anda mengklik tombol *Edit*, mengubah data yang diperlukan pada *form* yang muncul, kemudian mengklik *Simpan*. Sistem memperbarui data produk. |
| T5 | Memverifikasi Pembayaran | Pengguna berhasil memverifikasi bukti pembayaran dari pelanggan | Anda membuka halaman Manajemen Pesanan dari *sidebar* dan memilih pesanan yang menunggu verifikasi pembayaran. Anda memeriksa bukti pembayaran yang diunggah pelanggan, kemudian mengklik tombol *Verifikasi Pembayaran*. Sistem memperbarui status pembayaran menjadi terkonfirmasi. |
| T6 | Menolak Pembayaran | Pengguna berhasil menolak bukti pembayaran yang tidak valid | Anda membuka halaman Detail Pesanan untuk pesanan yang bukti pembayarannya tidak valid. Anda mengklik tombol *Tolak Pembayaran*, mengisi alasan penolakan pada *form* yang muncul, kemudian mengonfirmasi. Sistem memperbarui status pembayaran menjadi ditolak dan mengirimkan notifikasi kepada pelanggan. |
| T7 | Memproses Pesanan | Pengguna berhasil memproses pesanan yang pembayarannya telah terverifikasi | Anda membuka halaman Manajemen Pesanan dan memilih pesanan yang telah terverifikasi pembayarannya. Anda menggunakan *wizard* verifikasi untuk memeriksa kelengkapan item dan ketersediaan stok, kemudian mengklik tombol *Proses Pesanan*. Sistem memperbarui status pesanan menjadi Sedang Diproses. |
| T8 | Konfirmasi Siap Diambil | Pengguna berhasil mengonfirmasi pesanan siap untuk diambil pelanggan | Anda membuka halaman Manajemen Pesanan dan memilih pesanan berjenis *Pickup* yang berstatus Sedang Diproses. Anda memeriksa kesiapan barang dan mengklik tombol *Siap Diambil*. Sistem memperbarui status pesanan menjadi Siap Diambil. |
| T9 | Konfirmasi Dalam Pengiriman | Pengguna berhasil mengonfirmasi pesanan sedang dalam proses pengiriman | Anda membuka halaman Manajemen Pesanan dan memilih pesanan berjenis *Delivery* yang berstatus Sedang Diproses. Anda mengklik tombol *Dalam Pengiriman* untuk menandai bahwa pesanan telah diserahkan kepada kurir. Sistem memperbarui status pesanan menjadi Dalam Pengiriman. |
| T10 | Konfirmasi Pengiriman Selesai | Pengguna berhasil mengonfirmasi bahwa pesanan telah terkirim kepada pelanggan | Anda membuka halaman Manajemen Pesanan dan memilih pesanan yang berstatus Dalam Pengiriman. Anda mengunggah foto bukti pengiriman sebagai konfirmasi penerimaan oleh pelanggan, kemudian mengklik tombol *Konfirmasi Pengiriman*. Sistem memperbarui status pesanan menjadi Terkirim. |
| T11 | Menyelesaikan Pesanan | Pengguna berhasil menyelesaikan pesanan secara keseluruhan | Anda membuka halaman Manajemen Pesanan dan memilih pesanan yang berstatus Siap Diambil atau Terkirim. Anda mengklik tombol *Selesaikan Pesanan* untuk menandai bahwa transaksi telah selesai sepenuhnya. Sistem memperbarui status pesanan menjadi Selesai. |

**Tabel 3.32** Skenario *Usability Testing* Admin (lanjutan)

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T12 | Membuat Pesanan Manual | Pengguna berhasil membuat pesanan baru secara manual atas nama pelanggan | Anda membuka halaman Buat Pesanan dari *sidebar*. Anda memilih pelanggan, menambahkan produk beserta kuantitas yang diinginkan, memilih jenis pesanan dan metode pembayaran, kemudian mengonfirmasi pembuatan pesanan. Sistem membuat pesanan baru dan menampilkan halaman Detail Pesanan. |
| T13 | Membatalkan Pesanan | Pengguna berhasil membatalkan pesanan yang belum selesai diproses | Anda membuka halaman Manajemen Pesanan dan memilih pesanan yang ingin dibatalkan. Anda mengklik tombol *Batalkan Pesanan*, mengisi alasan pembatalan pada dialog konfirmasi yang muncul, kemudian mengonfirmasi. Sistem memperbarui status pesanan menjadi Dibatalkan. |
| T14 | Mengelola Kategori | Pengguna berhasil menambahkan kategori produk baru | Anda membuka halaman Manajemen Kategori dari *sidebar* dan mengklik tombol *Tambah Kategori*. Anda mengisi *form* dengan nama dan deskripsi kategori baru, kemudian mengklik *Simpan*. Sistem menyimpan kategori baru dan memperbarui daftar kategori. |
| T15 | Mengelola *Banner* | Pengguna berhasil menambahkan *banner* promosi baru | Anda membuka halaman Manajemen *Banner* dari *sidebar* dan mengklik tombol *Tambah Banner*. Anda mengisi *form* dengan judul, deskripsi, jenis tautan, dan mengunggah gambar *banner*, kemudian mengklik *Simpan*. Sistem menyimpan *banner* baru dan menampilkannya pada daftar. |
| T16 | Mengelola Pengumuman | Pengguna berhasil menambahkan pengumuman yang akan ditampilkan kepada pelanggan | Anda membuka halaman Manajemen Pengumuman dari *sidebar* dan mengklik tombol *Tambah Pengumuman*. Anda mengisi *form* dengan judul, isi, tanggal mulai, dan tanggal berakhir pengumuman, kemudian mengklik *Simpan*. Sistem menyimpan pengumuman baru. |
| T17 | Mengelola Rekening Pembayaran | Pengguna berhasil menambahkan rekening bank atau QRIS untuk pembayaran | Anda membuka halaman Manajemen Pembayaran dari *sidebar* dan mengklik tombol *Tambah Rekening*. Anda mengisi *form* dengan data rekening bank atau QRIS yang diperlukan, kemudian mengklik *Simpan*. Sistem menyimpan data rekening baru sebagai opsi pembayaran bagi pelanggan. |
| T18 | Mengelola Pengguna | Pengguna berhasil melihat dan memperbarui data pengguna terdaftar | Anda membuka halaman Manajemen Pengguna dari *sidebar* dan mencari pengguna tertentu menggunakan fitur pencarian. Anda memilih pengguna tersebut, mengklik tombol *Edit*, mengubah data yang diperlukan seperti status aktif atau *role*, kemudian menyimpan perubahan. |
| T19 | Mengatur Pengaturan Toko | Pengguna berhasil mengubah konfigurasi pengaturan toko | Anda membuka halaman Pengaturan Toko dari *sidebar* dan mengubah konfigurasi yang diperlukan, seperti nama toko, alamat, koordinat lokasi, radius pengiriman, dan pengaturan diskon pembelian pertama. Setelah selesai, Anda mengklik *Simpan* dan sistem memperbarui pengaturan toko. |
| T20 | Mencatat Pengeluaran | Pengguna berhasil mencatat data pengeluaran operasional toko | Anda membuka halaman Manajemen Pengeluaran dari *sidebar* dan mengklik tombol *Tambah Pengeluaran*. Anda mengisi *form* dengan nama pengeluaran, jumlah, harga satuan, tanggal, dan catatan tambahan, kemudian mengklik *Simpan*. Sistem menyimpan data pengeluaran baru. |
| T21 | Mencatat Distributor | Pengguna berhasil mencatat transaksi pembelian dari distributor | Anda membuka halaman Manajemen Distributor dari *sidebar* dan mengklik tombol *Tambah Transaksi Distributor*. Anda mengisi *form* dengan nama distributor, tanggal, nominal transaksi, dan catatan, kemudian mengklik *Simpan*. Sistem menyimpan data transaksi distributor. |
| T22 | Logout Admin | Pengguna berhasil keluar dari sistem | Anda mengklik menu akun atau ikon profil pada bagian atas *sidebar* dan memilih opsi *Logout*. Sistem menghapus sesi login Anda dan mengarahkan kembali ke halaman *Login Admin*. |

---

**Tabel 3.33** Skenario *Usability Testing* Pelanggan

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T1 | Mendaftar Akun | Pengguna berhasil membuat akun baru sebagai pelanggan | Anda ingin membuat akun baru sebagai pelanggan. Oleh karena itu, Anda membuka halaman Registrasi, mengisi *form* pendaftaran dengan data diri yang lengkap, menyetujui syarat dan ketentuan, kemudian mengklik tombol *Daftar* dan melakukan verifikasi akun melalui tautan yang dikirimkan ke email. |
| T2 | Login | Pengguna berhasil masuk ke dalam sistem sebagai pelanggan | Anda ingin masuk ke dalam sistem sebagai pelanggan. Oleh karena itu, Anda membuka halaman *Login*, memasukkan alamat email dan kata sandi yang telah terdaftar, kemudian mengklik tombol *Masuk*. |
| T3 | Mencari Produk | Pengguna berhasil menemukan produk menggunakan fitur pencarian | Anda ingin menemukan produk tertentu. Oleh karena itu, Anda menggunakan kolom pencarian pada *navigation bar* untuk mengetikkan nama atau kata kunci produk yang diinginkan, kemudian menekan *Enter*. |
| T4 | Melihat Detail Produk | Pengguna berhasil melihat informasi lengkap suatu produk | Anda ingin melihat informasi lengkap suatu produk. Oleh karena itu, Anda membuka halaman Daftar Produk dan memilih produk yang ingin dilihat untuk membuka halaman Detail Produk. |
| T5 | Menambah ke Keranjang | Pengguna berhasil menambahkan produk ke keranjang belanja | Anda ingin menambahkan produk ke keranjang belanja. Oleh karena itu, Anda membuka halaman Detail Produk, menentukan kuantitas yang diinginkan, kemudian mengklik tombol *Tambah ke Keranjang*. |
| T6 | Melakukan Pemesanan *Pickup* | Pengguna berhasil melakukan pemesanan dengan metode pengambilan di toko | Anda ingin melakukan pemesanan dengan metode pengambilan di toko. Oleh karena itu, Anda membuka *modal* keranjang, memilih jenis pesanan *Pickup* dan metode pembayaran yang diinginkan, kemudian mengklik tombol *Pesan Sekarang*. |
| T7 | Melakukan Pemesanan *Delivery* | Pengguna berhasil melakukan pemesanan dengan metode pengiriman ke alamat | Anda ingin melakukan pemesanan dengan metode pengiriman ke alamat. Oleh karena itu, Anda membuka *modal* keranjang, memilih jenis pesanan *Delivery*, memilih alamat pengiriman dari daftar alamat yang tersimpan, serta memilih metode pembayaran, kemudian mengklik tombol *Pesan Sekarang*. |
| T8 | Mengunggah Bukti Pembayaran | Pengguna berhasil mengunggah bukti pembayaran untuk pesanan yang telah dibuat | Anda ingin mengunggah bukti pembayaran untuk pesanan yang baru saja dibuat. Oleh karena itu, Anda membuka halaman Detail Pesanan, mengklik tombol *Unggah Bukti Pembayaran*, dan memilih foto bukti transfer dari perangkat Anda. |

**Tabel 3.34** Skenario *Usability Testing* Pelanggan (lanjutan)

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T9 | Melacak Status Pesanan | Pengguna berhasil memantau perkembangan status pesanan | Anda ingin memantau perkembangan status pesanan. Oleh karena itu, Anda membuka halaman Daftar Pesanan dari menu navigasi dan memilih salah satu pesanan untuk melihat riwayat perubahan statusnya secara kronologis. |
| T10 | Membatalkan Pesanan | Pengguna berhasil membatalkan pesanan yang belum diproses | Anda ingin membatalkan pesanan yang belum diproses. Oleh karena itu, Anda membuka halaman Detail Pesanan, mengklik tombol *Batalkan Pesanan*, dan mengonfirmasi pembatalan pada dialog yang muncul. |
| T11 | Memberikan Ulasan | Pengguna berhasil memberikan ulasan dan *rating* untuk produk yang telah dibeli | Anda ingin memberikan ulasan untuk produk yang telah dibeli. Oleh karena itu, Anda membuka halaman Detail Pesanan yang berstatus Selesai, mengklik tombol *Beri Ulasan* pada produk yang ingin diulas, memberikan *rating* dan komentar, kemudian mengklik tombol *Kirim*. |
| T12 | Mengelola Profil | Pengguna berhasil memperbarui informasi profil akun | Anda ingin memperbarui informasi profil akun. Oleh karena itu, Anda membuka halaman Profil dari menu navigasi, mengklik tombol *Edit Profil*, mengubah data yang diperlukan, kemudian mengklik *Simpan*. |
| T13 | Mengelola Alamat Pengiriman | Pengguna berhasil menambahkan alamat pengiriman baru pada akun | Anda ingin menambahkan alamat pengiriman baru. Oleh karena itu, Anda membuka halaman Profil, memilih bagian *Alamat Saya*, mengklik tombol *Tambah Alamat*, mengisi *form* dengan data alamat yang lengkap, kemudian mengklik *Simpan*. |
| T14 | Mengubah Kata Sandi | Pengguna berhasil mengubah kata sandi akun | Anda ingin mengubah kata sandi akun. Oleh karena itu, Anda membuka halaman Profil, memilih bagian *Ubah Kata Sandi*, mengisi *form* dengan kata sandi lama dan kata sandi baru, kemudian mengklik *Simpan*. |
| T15 | Logout | Pengguna berhasil keluar dari sistem | Anda ingin keluar dari sistem. Oleh karena itu, Anda membuka menu akun pada *navigation bar*, memilih opsi *Keluar*, dan sistem mengarahkan Anda kembali ke halaman *Login*. |
