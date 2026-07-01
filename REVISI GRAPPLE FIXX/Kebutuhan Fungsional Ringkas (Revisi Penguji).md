# Kebutuhan Fungsional — Versi Ringkas (Revisi Penguji)

> **Alasan revisi.** Penguji menilai daftar kebutuhan fungsional lama (**88 butir**) terlalu banyak/rinci. Dokumen ini **mempertahankan gaya & format yang sama** (daftar bernomor "Sistem dapat …"), hanya **menggabungkan butir-butir yang serupa** — terutama operasi CRUD pada entitas yang sama (tampil/tambah/edit/hapus → "mengelola"). Hasil: **88 → 34 butir**, tanpa kehilangan cakupan. Detail tiap operasi tetap diuji penuh di **Black Box Testing** (Tabel 3.30–3.43).
>
> **Cara pakai:** ganti isi **Tabel 3.2 (Kebutuhan Fungsional Sistem)** lama dengan daftar di bawah. Penomoran tetap menerus seperti format asli (akan menjadi Tabel 3.2 + lanjutan).

---

## Tabel 3.2 Kebutuhan Fungsional Sistem

| No. | Kebutuhan Fungsional |
|:---:|---|
| 1 | Sistem dapat melakukan registrasi customer dan verifikasi email setelah registrasi |
| 2 | Sistem dapat melakukan login sebagai customer maupun admin |
| 3 | Sistem dapat melakukan reset kata sandi customer |
| 4 | Sistem dapat melakukan logout |
| 5 | Sistem dapat menampilkan halaman beranda beserta banner, kategori, produk, brand, FAQ, dan pengumuman toko |
| 6 | Sistem dapat menampilkan, mencari, dan menyaring daftar produk berdasarkan kategori, brand, dan harga |
| 7 | Sistem dapat menampilkan detail produk beserta harga grosir dan ulasan customer |
| 8 | Sistem dapat mengelola item pada keranjang belanja (menambah, mengubah kuantitas, dan menghapus) |
| 9 | Sistem dapat membuat pesanan dengan tipe ambil di toko (*pickup*) atau pengiriman (*delivery*) |
| 10 | Sistem dapat memilih metode pembayaran transfer bank atau QRIS dan menerapkan diskon pembelian pertama secara otomatis |
| 11 | Sistem dapat menampilkan daftar dan detail pesanan customer |
| 12 | Sistem dapat mengunggah bukti pembayaran pada pesanan |
| 13 | Sistem dapat membatalkan pesanan yang belum diproses dan melakukan pemesanan ulang |
| 14 | Sistem dapat memberikan ulasan dan rating produk setelah pesanan selesai |
| 15 | Sistem dapat menampilkan dan mengedit profil customer beserta foto profil |
| 16 | Sistem dapat mengelola alamat pengiriman customer (menambah, mengedit, menghapus, dan mengatur alamat default) |
| 17 | Sistem dapat mengubah kata sandi customer |
| 18 | Sistem dapat mengganti bahasa antarmuka aplikasi |
| 19 | Sistem dapat menampilkan dashboard admin beserta statistik dan grafik penjualan |
| 20 | Sistem dapat mengelola data produk (menampilkan, menambah, mengedit, dan menghapus) |
| 21 | Sistem dapat mengelola kategori produk |
| 22 | Sistem dapat mengelola brand produk |
| 23 | Sistem dapat menampilkan daftar dan detail pesanan pada halaman admin |
| 24 | Sistem dapat memverifikasi atau menolak bukti pembayaran pesanan |
| 25 | Sistem dapat memproses pesanan, menandai siap diambil atau dalam pengiriman, dan mengonfirmasi pengiriman dengan foto bukti |
| 26 | Sistem dapat menyelesaikan dan membatalkan pesanan |
| 27 | Sistem dapat membuat pesanan baru secara manual (POS) |
| 28 | Sistem dapat mengelola data pengguna (menampilkan daftar, melihat detail, dan mengedit) |
| 29 | Sistem dapat mengelola banner |
| 30 | Sistem dapat mengelola pengumuman toko |
| 31 | Sistem dapat mengelola metode pembayaran toko |
| 32 | Sistem dapat mengelola data pengeluaran operasional toko |
| 33 | Sistem dapat mengelola data distributor |
| 34 | Sistem dapat menampilkan dan mengedit pengaturan toko |

---

## Catatan untuk pegangan sidang (tidak dimasukkan ke skripsi)

Butir yang digabung dari 88 lama (kalau penguji menanyakan):

- **No. 8** ← keranjang (lama 15–17)
- **No. 16** ← alamat (lama 31–34)
- **No. 20** ← produk admin (lama 39–43)
- **No. 21** ← kategori (lama 44–47)
- **No. 22** ← brand (lama 48–51)
- **No. 25–26** ← alur proses pesanan admin (lama 56–61)
- **No. 28** ← pengguna (lama 63–65)
- **No. 29** ← banner (lama 66–69)
- **No. 30** ← pengumuman (lama 70–73)
- **No. 31** ← metode pembayaran (lama 74–77)
- **No. 32** ← pengeluaran (lama 78–81)
- **No. 33** ← distributor (lama 82–86)

Seluruh 88 butir tetap tercakup; yang berubah hanya tingkat keringkasan penyajian. *Traceability* use case → kebutuhan → black box tetap utuh.
