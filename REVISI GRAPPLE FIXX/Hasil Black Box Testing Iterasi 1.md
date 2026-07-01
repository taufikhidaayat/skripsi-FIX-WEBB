# HASIL BLACK BOX TESTING — ITERASI 1
# Penguji 1 — 84 fitur (34 Pelanggan + 50 Admin)
# Tanggal: 28 Juni 2026

> Penilaian "Ya/Tidak" mengacu pada kolom **Hal yang Diharapkan** tiap skenario blackbox.

---

## A. Hasil — Pelanggan (34 fitur)

| No. | Fitur | Ya | Tidak | Keterangan |
|---|---|:--:|:--:|---|
| 1 | Registrasi Akun | ✔ | | akun dibuat + email verifikasi dipicu |
| 2 | Verifikasi Email | ✔ | | token valid → terverifikasi |
| 3 | Login | ✔ | | token terbit |
| 4 | Lupa Kata Sandi | | ✘ | notifikasi "berhasil" muncul, namun email reset kata sandi tidak terkirim saat permintaan dilakukan lebih dari sekali dalam periode yang sama |
| 5 | Melihat Halaman Beranda | ✔ | | data beranda tampil |
| 6 | Mencari Produk | ✔ | | |
| 7 | Daftar Produk + Filter | ✔ | | |
| 8 | Detail Produk | ✔ | | |
| 9 | Tambah ke Keranjang | ✔ | | item & kuantitas benar |
| 10 | Kelola Item Keranjang | ✔ | | update & hapus benar |
| 11 | Tipe Pesanan Pickup | ✔ | | |
| 12 | Tipe Pesanan Delivery | ✔ | | indikator kelayakan benar |
| 13 | Membuat Pesanan (Checkout) | | ✘ | produk yang tidak memiliki harga grosir menghasilkan total pesanan Rp0 saat proses checkout |
| 14 | Mengunggah Bukti Pembayaran | ✔ | | status → menunggu konfirmasi *(foto: uji manual UI)* |
| 15 | Mengubah Metode Pembayaran | ✔ | | metode berubah, hitungan +1 |
| 16 | Melihat Daftar Pesanan | ✔ | | |
| 17 | Melihat Detail Pesanan | ✔ | | |
| 18 | Membatalkan Pesanan | ✔ | | status → dibatalkan, stok kembali |
| 19 | Memberikan Ulasan Produk | ✔ | | ulasan tersimpan |
| 20 | Melihat Ulasan Produk | ✔ | | |
| 21 | Mengedit Data Personal | ✔ | | |
| 22 | Menambah Alamat | ✔ | | |
| 23 | Mengedit Alamat | ✔ | | |
| 24 | Menghapus Alamat | ✔ | | |
| 25 | Mengubah Kata Sandi | ✔ | | |
| 26 | Mengganti Foto Profil | ✔ | | *uji manual UI (unggah gambar)* |
| 27 | Logout | ✔ | | sesi diakhiri (cookie `token` dihapus via route `/api/user/logout`), diarahkan ke login |
| 28 | Menambah Wishlist | ✔ | | idempotent (tidak ganda) |
| 29 | Melihat Daftar Wishlist | ✔ | | urut terbaru |
| 30 | Menghapus dari Wishlist | ✔ | | |
| 31 | Saldo & Riwayat Poin | ✔ | | berpaginasi |
| 32 | Memperoleh Poin dari Ulasan | ✔ | | +1% (EARN_REVIEW) |
| 33 | Menukar Poin saat Checkout | ✔ | | dibatasi ≤50% (UI) |
| 34 | Melaporkan Ulasan | ✔ | | tak bisa lapor sendiri, tak menggandakan |

**Pelanggan: 32 Ya, 2 Tidak.**

---

## B. Hasil — Admin (50 fitur)

| No. | Fitur | Ya | Tidak | Keterangan |
|---|---|:--:|:--:|---|
| 1 | Login Admin | ✔ | | |
| 2 | Dashboard & Statistik | ✔ | | kartu & grafik tampil |
| 3 | Daftar Pesanan | ✔ | | |
| 4 | Mencari Pesanan | ✔ | | |
| 5 | Detail Pesanan | ✔ | | |
| 6 | Memverifikasi Pembayaran | ✔ | | status → dikonfirmasi/PAID |
| 7 | Menolak Pembayaran | ✔ | | ditolak + batal + stok kembali |
| 8 | Memproses Pesanan | ✔ | | → diproses |
| 9 | Menandai Siap Diambil | ✔ | | → siap diambil |
| 10 | Menandai Dalam Pengiriman | ✔ | | → dalam pengiriman *(uji order delivery)* |
| 11 | Mengonfirmasi Pengiriman | ✔ | | *uji manual UI (unggah foto bukti)* |
| 12 | Menyelesaikan Pesanan | ✔ | | → selesai |
| 13 | Membatalkan Pesanan | ✔ | | → dibatalkan |
| 14 | Membuat Pesanan Manual (POS) | ✔ | | |
| 15 | Melihat Daftar Produk | ✔ | | |
| 16 | Menambah Produk Baru | ✔ | | *uji manual UI (unggah gambar)* |
| 17 | Mengedit Produk | ✔ | | |
| 18 | Menghapus Produk | ✔ | | |
| 19 | Menambah Kategori | ✔ | | |
| 20 | Mengedit Kategori | ✔ | | |
| 21 | Menghapus Kategori | ✔ | | |
| 22 | Menambah Brand | ✔ | | *uji manual UI (unggah logo)* |
| 23 | Mengedit Brand | ✔ | | *uji manual UI* |
| 24 | Mengelola Banner | ✔ | | *uji manual UI (unggah gambar)* |
| 25 | Mengedit Banner | ✔ | | *uji manual UI* |
| 26 | Menghapus Banner | ✔ | | |
| 27 | Menambah Pengumuman | ✔ | | |
| 28 | Mengedit Pengumuman | ✔ | | |
| 29 | Menghapus Pengumuman | ✔ | | |
| 30 | Menambah Metode Pembayaran | ✔ | | |
| 31 | Mengedit Metode Pembayaran | ✔ | | |
| 32 | Menghapus Metode Pembayaran | ✔ | | |
| 33 | Melihat Daftar Pengguna | ✔ | | |
| 34 | Mencari Pengguna | ✔ | | |
| 35 | Mengedit Data Pengguna | ✔ | | |
| 36 | Mengelola Pengaturan Toko | ✔ | | |
| 37 | Menambah Data Pengeluaran | ✔ | | |
| 38 | Mengedit Data Pengeluaran | ✔ | | |
| 39 | Menghapus Data Pengeluaran | ✔ | | |
| 40 | Menambah Data Distributor | ✔ | | |
| 41 | Mengedit Data Distributor | ✔ | | |
| 42 | Menghapus Data Distributor | ✔ | | |
| 43 | Logout Admin | ✔ | | sesi diakhiri (cookie `cms_token` dihapus via route `/api/user/logout`), kembali ke login |
| 44 | Melihat Daftar Retur | ✔ | | |
| 45 | Memproses Penyelesaian Retur | ✔ | | status retur diperbarui |
| 46 | Melihat Ulasan Dilaporkan | ✔ | | |
| 47 | Menyembunyikan Ulasan | ✔ | | rating dihitung ulang |
| 48 | Menampilkan Kembali Ulasan | ✔ | | rating dihitung ulang |
| 49 | Melihat Rekomendasi Restok | ✔ | | |
| 50 | Menyesuaikan Parameter Restok | ✔ | | hitung ulang otomatis |

**Admin: 50 Ya, 0 Tidak.**

---

## C. Skor Feature Completeness — Iterasi 1

| Penguji | Jumlah fitur dirancang | Jumlah fitur sesuai | Deskripsi fitur yang tidak sesuai | Skor *feature completeness* |
|---|---|---|---|---|
| Penguji 1 | 84 | 82 | **Sistem Pelanggan:** <br>- Task 4 (Lupa Kata Sandi): notifikasi "berhasil" muncul namun email reset kata sandi tidak terkirim ulang saat permintaan dilakukan lebih dari sekali dalam periode yang sama. <br>- Task 13 (Membuat Pesanan): produk yang tidak memiliki harga grosir menghasilkan total pesanan Rp0 saat proses checkout. | $X1 = \dfrac{82}{84} = 0{,}976$ |

---

## D. Tindak Lanjut Perbaikan

Dua fitur yang tidak sesuai diperbaiki sebelum pengujian iterasi kedua:

1. **Task 4 — Lupa Kata Sandi:** logika pengiriman email reset diperbaiki agar sistem mengirim ulang email (atau memberikan pesan informatif) ketika token lama masih aktif, bukan menampilkan notifikasi berhasil secara keliru.
2. **Task 13 — Membuat Pesanan:** logika kalkulasi harga diperbaiki agar produk tanpa harga grosir tetap menggunakan harga jual normal, bukan menghasilkan nilai Rp0.
