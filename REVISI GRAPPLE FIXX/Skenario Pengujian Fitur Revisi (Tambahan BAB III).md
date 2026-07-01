# Skenario Pengujian — Tambahan Fitur Revisi (BAB III)

> **Tujuan dokumen.** Skenario *black box* & *usability* versi awal (di `GRAPPLE_DOCS/09_blackbox_testing.md` dan `10_usability_testing.md`) dibuat **sebelum** fitur hasil revisi ditambahkan, sehingga **belum mencakup**: Wishlist, Poin Loyalitas, Retur, Moderasi/Laporan Ulasan, dan Rekomendasi Restok. Dokumen ini melengkapi skenario tersebut agar pengujian konsisten dengan *wireframe* revisi (3159–3166) dan BAB IV. **Gabungkan** skenario berikut ke tabel skenario pada BAB III (lanjutkan penomoran terakhir: pelanggan setelah No. 27, admin setelah No. 43; *usability* pelanggan setelah T15, admin setelah T19).

---

## A. Tambahan Skenario *Black Box Testing* — Pelanggan

**Tabel 3.X Skenario *Blackbox Testing* Pelanggan (lanjutan — fitur revisi)**

| No | Fitur | Langkah Pengujian | Hasil yang Diharapkan | Ya | Tidak |
|----|-------|-------------------|-----------------------|----|-------|
| 28 | Menambah Produk ke Wishlist | 1. Buka halaman detail produk.<br>2. Tekan tombol *wishlist* (♥) di samping tombol keranjang. | Sistem menyimpan produk ke *wishlist* dan ikon ♥ berubah menjadi aktif. Menambah produk yang sudah ada tidak menggandakan data (*idempotent*). | | |
| 29 | Melihat Daftar Wishlist | 1. Buka halaman Profil.<br>2. Tekan kartu/menu "Wishlist". | Sistem menampilkan daftar produk favorit pelanggan, diurutkan dari yang paling baru ditambahkan. | | |
| 30 | Menghapus Produk dari Wishlist | 1. Buka halaman Wishlist.<br>2. Tekan tombol hapus (♥ aktif) pada salah satu kartu produk. | Sistem menghapus produk dari *wishlist* dan kartu produk tidak lagi tampil pada daftar. | | |
| 31 | Melihat Saldo & Riwayat Poin | 1. Buka halaman Profil.<br>2. Tekan kartu/menu "Poin". | Sistem menampilkan saldo poin terkini beserta riwayat transaksi poin (perolehan dari ulasan dan penggunaan saat *checkout*) dengan paginasi. | | |
| 32 | Memperoleh Poin dari Ulasan | 1. Beri ulasan pada produk dari pesanan selesai dengan komentar memenuhi panjang minimum.<br>2. Buka halaman Poin. | Sistem menambah saldo poin sebesar 1% dari nilai item yang diulas dan mencatat transaksi bertipe perolehan poin (*EARN_REVIEW*). | | |
| 33 | Menukar Poin saat *Checkout* | 1. Buka modal keranjang dengan minimal satu item dan pastikan memiliki saldo poin.<br>2. Aktifkan opsi tukar poin dan masukkan jumlah poin (maksimal 50% dari total).<br>3. Lakukan *checkout*. | Sistem mengurangi total tagihan sesuai poin yang ditukar, memotong saldo poin pelanggan, dan mencatat transaksi bertipe penggunaan poin (*REDEEM_ORDER*). Penukaran melebihi 50% total ditolak. | | |
| 34 | Melaporkan Ulasan | 1. Buka seksi ulasan pada halaman detail produk.<br>2. Tekan tombol "Laporkan" pada salah satu ulasan milik pelanggan lain.<br>3. Pilih alasan laporan, isi catatan jika alasan "Lainnya", lalu kirim. | Sistem menyimpan laporan dan menampilkan notifikasi berhasil. Pelanggan tidak dapat melaporkan ulasannya sendiri, dan laporan ganda dari akun yang sama tidak menggandakan data. | | |

---

## B. Tambahan Skenario *Black Box Testing* — Admin

**Tabel 3.X Skenario *Blackbox Testing* Admin (lanjutan — fitur revisi)**

| No | Fitur | Langkah Pengujian | Hasil yang Diharapkan | Ya | Tidak |
|----|-------|-------------------|-----------------------|----|-------|
| 44 | Melihat Daftar Retur | 1. Buka halaman Manajemen Retur (dari *dashboard* / seksi halaman Pesanan).<br>2. Amati daftar pengajuan retur. | Sistem menampilkan daftar pengajuan retur lengkap dengan informasi pesanan, item, kuantitas, alasan, foto bukti, nilai *refund*, dan status penyelesaian. | | |
| 45 | Memproses Penyelesaian Retur | 1. Buka detail salah satu pengajuan retur.<br>2. Pilih jenis penyelesaian (Penggantian/*Replacement* atau Pengembalian Dana/*Refund*).<br>3. Konfirmasi penyelesaian. | Sistem memperbarui status retur sesuai penyelesaian yang dipilih dan menampilkan notifikasi berhasil. | | |
| 46 | Melihat Ulasan Dilaporkan | 1. Tekan menu Moderasi Ulasan.<br>2. Amati daftar ulasan yang dilaporkan pelanggan. | Sistem menampilkan daftar ulasan yang dilaporkan beserta alasan, jumlah laporan, dan isi ulasan. | | |
| 47 | Menyembunyikan Ulasan | 1. Buka daftar ulasan dilaporkan.<br>2. Tekan tombol "Sembunyikan" pada salah satu ulasan. | Sistem menandai ulasan sebagai tersembunyi (`isHidden`), menghitung ulang rata-rata *rating* produk dengan mengecualikan ulasan tersembunyi, dan ulasan tidak lagi tampil di sisi pelanggan. | | |
| 48 | Menampilkan Kembali Ulasan | 1. Buka daftar ulasan yang tersembunyi.<br>2. Tekan tombol "Tampilkan". | Sistem mengembalikan visibilitas ulasan dan menghitung ulang rata-rata *rating* produk dengan menyertakan ulasan tersebut kembali. | | |
| 49 | Melihat Rekomendasi Restok | 1. Tekan menu "Restok" pada *sidebar*. | Sistem menampilkan daftar produk yang disarankan untuk dibeli ulang beserta rata-rata penjualan harian, *reorder point*, saran kuantitas, dan estimasi biaya. | | |
| 50 | Menyesuaikan Parameter Restok | 1. Buka halaman Rekomendasi Restok.<br>2. Ubah parameter rentang waktu (*window*), *lead time*, atau *safety stock*.<br>3. Terapkan parameter. | Sistem menghitung ulang rekomendasi restok sesuai parameter baru dan memperbarui daftar serta total estimasi biaya. | | |

---

## C. Tambahan Skenario *Usability Testing* — Pelanggan

**Tabel 3.X Skenario *Usability Testing* Pelanggan (lanjutan — fitur revisi)**

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T16 | Menambah ke Wishlist | Pengguna berhasil menyimpan produk ke daftar favorit | Anda ingin menyimpan produk favorit. Oleh karena itu, Anda membuka halaman Detail Produk, menekan tombol *wishlist* (♥), lalu membuka halaman Wishlist dari Profil untuk memastikan produk telah tersimpan. |
| T17 | Menukar Poin saat *Checkout* | Pengguna berhasil menggunakan poin untuk memotong tagihan | Anda ingin menggunakan poin saat berbelanja. Oleh karena itu, Anda membuka modal keranjang, mengaktifkan opsi tukar poin, memasukkan jumlah poin yang ingin digunakan, kemudian menyelesaikan *checkout* dan memastikan total tagihan berkurang. |

---

## D. Tambahan Skenario *Usability Testing* — Admin

**Tabel 3.X Skenario *Usability Testing* Admin (lanjutan — fitur revisi)**

| Kode Tugas | Tugas | Tujuan | Skenario Tugas |
|:---:|---|---|---|
| T20 | Memproses Retur | Pengguna berhasil menyelesaikan pengajuan retur pelanggan | Anda membuka halaman Manajemen Retur, memilih salah satu pengajuan retur, memeriksa foto bukti dan detailnya, memilih jenis penyelesaian (penggantian atau pengembalian dana), kemudian mengonfirmasi. Sistem memperbarui status retur. |
| T21 | Memoderasi Ulasan Dilaporkan | Pengguna berhasil menindaklanjuti ulasan yang dilaporkan | Anda membuka halaman Moderasi Ulasan, memeriksa ulasan yang dilaporkan beserta alasannya, kemudian menekan tombol *Sembunyikan* untuk menonaktifkan ulasan yang melanggar. Sistem menyembunyikan ulasan dan menghitung ulang *rating* produk. |
| T22 | Melihat Rekomendasi Restok | Pengguna berhasil memperoleh saran pembelian ulang stok | Anda membuka halaman Rekomendasi Restok dari *sidebar*, menyesuaikan parameter *lead time* dan *safety stock*, lalu mengamati daftar produk yang disarankan untuk dibeli ulang beserta estimasi biayanya. |

---

> **Catatan integrasi BAB IV.** Saat skenario di atas dijalankan, hasil (kolom Ya/Tidak dan data waktu/`success`) ikut dihitung pada **Tabel hasil *Black Box Testing*** dan **analisis *Usability*** di BAB IV. Pastikan nilai `p` (jumlah fitur dirancang) pada rumus *feature completeness* mencakup tambahan skenario ini.
