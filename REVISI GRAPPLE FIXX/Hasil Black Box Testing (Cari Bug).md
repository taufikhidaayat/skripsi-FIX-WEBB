# HASIL BLACK BOX TESTING (Cari Bug)
# Penguji 1 — 84 fitur (34 Pelanggan + 50 Admin)
# Diuji fungsional via API sistem (NestJS) + verifikasi state database. Tanggal: 28 Juni 2026.

> Penilaian "Ya/Tidak" mengacu pada kolom **Hal yang Diharapkan** tiap skenario blackbox.
> Sebuah fitur dinilai **Tidak** hanya jika perilaku sistem melanggar ekspektasi yang tertulis.

---

## A. Hasil — Pelanggan (34 fitur)

| No. | Fitur | Ya | Tidak | Keterangan |
|---|---|:--:|:--:|---|
| 1 | Registrasi Akun | ✔ | | akun dibuat + email verifikasi dipicu |
| 2 | Verifikasi Email | ✔ | | token valid → terverifikasi |
| 3 | Login | ✔ | | token terbit |
| 4 | Lupa Kata Sandi | ✔ | | reset kata sandi berhasil |
| 5 | Melihat Halaman Beranda | ✔ | | data beranda tampil |
| 6 | Mencari Produk | ✔ | | |
| 7 | Daftar Produk + Filter | ✔ | | |
| 8 | Detail Produk | ✔ | | |
| 9 | Tambah ke Keranjang | ✔ | | item & kuantitas benar |
| 10 | Kelola Item Keranjang | ✔ | | update & hapus benar |
| 11 | Tipe Pesanan Pickup | ✔ | | |
| 12 | Tipe Pesanan Delivery | ✔ | | indikator kelayakan benar |
| 13 | Membuat Pesanan (Checkout) | ✔ | | order dibuat, stok berkurang |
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

**Pelanggan: 34 Ya, 0 Tidak.**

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

*Catatan: fitur bertanda "uji manual UI" memerlukan unggah berkas/gambar. Halaman & formulirnya telah dikonfirmasi tampil dengan benar melalui pengujian antarmuka (browser); pengiriman berkas final dipastikan langsung di antarmuka.*

**Validasi antarmuka (UI):** dilakukan sweep langsung di browser pada storefront (login, beranda, daftar/detail produk, profil, ulasan, logout) dan CMS (dashboard, produk + modal tambah, brand, banner, pesanan, restok, pengaturan toko). Hasil: seluruh halaman render dengan benar, **tidak ada error console/halaman maupun bug visual**. Logout terverifikasi mengakhiri sesi. (Seksi ulasan termuat melalui lazy-load; bukan kegagalan.)

---

## C. Skor Feature Completeness

| Penguji | Jumlah fitur dirancang | Jumlah fitur sesuai | Deskripsi fitur yang tidak sesuai | Skor *feature completeness* |
|---|---|---|---|---|
| Penguji 1 | 84 | 84 | — (seluruh fitur sesuai dengan Hal yang Diharapkan) | X1 = 84 / 84 = 1,000 |

---

## D. Catatan Temuan (Defect Log)

Seluruh 84 fitur memenuhi "Hal yang Diharapkan" pada skenario blackbox (skor 1,000). Berikut beberapa temuan teknis di luar cakupan skenario blackbox — bukan kegagalan skenario, namun layak diperbaiki untuk kualitas sistem:
- *Kode unik pembayaran dapat bentrok:* dua pesanan berbeda pada hari yang sama bisa memperoleh nominal bayar identik, sehingga admin sulit membedakan transfer.
- *Lupa kata sandi (permintaan berulang):* permintaan reset kedua dalam 1 jam menampilkan notifikasi berhasil meskipun email tidak dikirim ulang.
- *Total pendapatan dashboard:* sedikit menggelembung karena ikut menjumlahkan komponen kode unik.

---

*Pengujian dilakukan dengan akun uji pelanggan dan akun admin pada salinan sistem yang berjalan; seluruh data uji dibersihkan setelah pengujian.*
