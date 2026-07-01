# Usability Testing — Versi Ringkas (Tugas Inti)

> **Tujuan dokumen.** Menggantikan tabel *usability testing* yang panjang (Admin 22 tugas, Pelanggan 15 tugas) dengan **daftar tugas inti** yang lebih ringkas dan layak diujikan ke partisipan nyata. Setiap tugas dipilih karena (a) merepresentasikan alur utama sistem, dan (b) menjawab langsung **rumusan masalah** penelitian. Black Box Testing **tetap lengkap** (tidak dipangkas) karena mengukur *feature completeness* `X = I/P`; yang diringkas hanya *usability*.
>
> **Pemetaan ke Rumusan Masalah:**
> - **RM1** — Belanja daring + insentif (promosi, diskon pembelian pertama)
> - **RM2** — Pencatatan keuangan otomatis (pendapatan, distributor, pengeluaran) + dashboard
> - **RM3** — Layanan pengiriman mandiri (delivery & pickup, validasi radius *Euclidean Distance*)
> - **RM4** — Manajemen konten (CMS) + dashboard analytics

---

## A. Skenario *Usability Testing* Admin (11 Tugas)

**Tabel 3.44 Skenario *Usability Testing* Admin**

| Kode | Tugas | RM | Tujuan | Skenario Tugas |
|:---:|---|:---:|---|---|
| T1 | Login Admin | — | Masuk ke CMS sebagai admin | Anda membuka halaman *Login Admin*, memasukkan email dan kata sandi yang valid, lalu mengklik *Masuk*. Sistem mengarahkan Anda ke *Dashboard*. |
| T2 | Melihat Dashboard & Statistik | RM4 | Memantau performa toko secara cepat | Anda membuka *Dashboard* dan mengamati ringkasan statistik (total pendapatan, jumlah pesanan, pengguna, grafik penjualan bulanan). Anda memfilter berdasarkan tahun untuk melihat tren penjualan. |
| T3 | Menambah Produk Baru | RM4 | Mengelola katalog secara mandiri | Anda membuka *Manajemen Produk*, mengklik *Tambah Produk*, mengisi data (nama, harga, stok, kategori, merek) dan mengunggah gambar, lalu *Simpan*. |
| T4 | Mengelola Banner Promosi | RM1, RM4 | Mengatur konten promosi tanpa coding | Anda membuka *Manajemen Banner*, mengklik *Tambah Banner*, mengisi judul/deskripsi/tautan dan mengunggah gambar, lalu *Simpan*. Banner aktif tampil di beranda pelanggan. |
| T5 | Memverifikasi Pembayaran | RM1 | Memvalidasi bukti bayar pelanggan | Anda membuka *Manajemen Pesanan*, memilih pesanan yang menunggu verifikasi, memeriksa bukti pembayaran yang diunggah pelanggan, lalu mengklik *Verifikasi Pembayaran*. |
| T6 | Memproses hingga Menyelesaikan Pesanan | RM3 | Menjalankan alur pesanan dari proses → kirim/ambil → selesai | Anda memproses pesanan terverifikasi melalui *wizard*: menandai *Sedang Diproses*, lalu (sesuai tipe) *Siap Diambil* atau *Dalam Pengiriman* + unggah bukti kirim, hingga *Selesaikan Pesanan*. |
| T7 | Membuat Pesanan Manual (POS) | RM1 | Mencatat transaksi langsung di toko | Anda membuka *Buat Pesanan*, memilih pelanggan, menambahkan produk beserta kuantitas, memilih tipe pesanan dan metode pembayaran, lalu mengonfirmasi. |
| T8 | Mencatat Pembayaran Distributor | RM2 | Merekap pembayaran ke distributor | Anda membuka *Manajemen Distributor*, mengklik *Tambah Distributor*, mengisi nama distributor/tanggal/nominal/catatan, lalu *Simpan*. |
| T9 | Mencatat Pengeluaran | RM2 | Mencatat pengeluaran operasional toko | Anda membuka *Manajemen Pengeluaran*, mengklik *Tambah Pengeluaran*, mengisi nama/jumlah/harga satuan/tanggal, lalu *Simpan*. |
| T10 | Mengatur Pengaturan Toko | RM3 | Mengatur radius kirim & diskon | Anda membuka *Pengaturan Toko*, menyetel lokasi toko di peta, radius pengiriman maksimal, minimum pembelian, dan diskon pembelian pertama, lalu *Simpan Pengaturan*. |
| T11 | Logout Admin | — | Keluar dari sistem | Anda mengklik menu akun pada sidebar dan memilih *Logout*. Sistem mengarahkan kembali ke halaman *Login Admin*. |

> **Catatan penyederhanaan:** alur 6 tahap *wizard* (Verifikasi → Proses → Siap Diambil/Dalam Pengiriman → Konfirmasi → Selesai) diringkas menjadi **T5 (Verifikasi Pembayaran)** + **T6 (Proses hingga Selesai)**. CRUD kategori/brand/pengumuman/metode pembayaran sengaja tidak diujikan terpisah karena polanya identik dengan T3/T4 (sudah terwakili) dan seluruhnya tetap diuji penuh di *Black Box Testing*.

---

## B. Skenario *Usability Testing* Pelanggan (10 Tugas)

**Tabel 3.48 Skenario *Usability Testing* Pelanggan**

| Kode | Tugas | RM | Tujuan | Skenario Tugas |
|:---:|---|:---:|---|---|
| T1 | Mendaftar Akun | RM1 | Membuat akun pelanggan baru | Anda membuka halaman *Registrasi*, mengisi data diri lengkap, lalu mengklik *Daftar* dan memverifikasi akun melalui tautan yang dikirim ke email. |
| T2 | Login | — | Masuk sebagai pelanggan | Anda membuka halaman *Login*, memasukkan email dan kata sandi terdaftar, lalu mengklik *Masuk*. |
| T3 | Mencari & Melihat Detail Produk | RM1 | Menemukan dan melihat info produk lengkap | Anda mengetik kata kunci produk pada kolom pencarian *navigation bar*, menekan *Enter*, lalu membuka salah satu produk untuk melihat detail (harga, diskon, harga grosir, stok, ulasan). |
| T4 | Menambah ke Keranjang | RM1 | Memasukkan produk ke keranjang | Anda membuka *Detail Produk*, menentukan kuantitas, lalu mengklik *Tambah ke Keranjang*. |
| T5 | Pemesanan *Delivery* | RM3 | Memesan dengan pengiriman ke alamat | Anda membuka modal keranjang, memilih *Pengiriman (Delivery)*, memilih alamat tersimpan, memeriksa indikator kelayakan (jarak & minimum belanja), memilih metode pembayaran, lalu *Pesan Sekarang*. |
| T6 | Pemesanan *Pickup* | RM3 | Memesan dengan ambil di toko | Anda membuka modal keranjang, memilih *Ambil di Toko (Pickup)*, memilih metode pembayaran, lalu *Pesan Sekarang*. |
| T7 | Mengunggah Bukti Pembayaran | RM1 | Menyelesaikan pembayaran transfer/QRIS | Anda membuka *Detail Pesanan*, mengklik *Lengkapi Pembayaran*, memperhatikan rekening/kode QRIS, mengunggah foto bukti, lalu *Kirim Bukti Pembayaran*. |
| T8 | Melacak Status Pesanan | RM3 | Memantau perkembangan pesanan | Anda membuka *Daftar Pesanan*, memilih satu pesanan, dan melihat *timeline* riwayat status secara kronologis. |
| T9 | Memberikan Ulasan Produk | RM1 | Memberi rating & ulasan setelah selesai | Anda membuka *Detail Pesanan* berstatus *Selesai*, mengklik *Beri Ulasan*, memberi rating bintang dan komentar, lalu *Kirim*. |
| T10 | Logout | — | Keluar dari sistem | Anda membuka menu akun pada *navigation bar*, memilih *Keluar*. Sistem mengarahkan ke halaman *Login*. |

> **Catatan penyederhanaan:** Mencari produk + melihat detail digabung menjadi **T3** (satu alur tugas). Kelola profil/alamat/ubah kata sandi/ganti foto tidak diujikan terpisah karena bersifat pendukung dan polanya seragam; pengelolaan alamat sudah tersentuh di T5 (Delivery). Semuanya tetap diuji penuh di *Black Box Testing*.

---

## C. Dampak ke Perhitungan (yang perlu disesuaikan di BAB IV)

Karena jumlah tugas berubah, **nilai `N` (jumlah tugas)** pada rumus *usability* ikut berubah:

- **Success Rate** `= ((S + (P × 0,5)) / Total Task) × 100%` → *Total Task* = 11 (admin) / 10 (pelanggan)
- **Time-Based Efficiency** `= (ΣΣ (n_ij / t_ij)) / NR` → `N` = 11/10, `NR` = N × jumlah responden
- **Error Rate** `= Total Defect / (Total Opportunities × Total Participants)` → *Opportunities* mengikuti jumlah tugas baru
- **Memorability** & **SUS** tidak terpengaruh jumlah tugas (kuesioner tetap 4 & 10 pernyataan)

> Pastikan narasi BAB IV menyebut "11 tugas admin" dan "10 tugas pelanggan" secara konsisten, dan **Tabel 2.x DAFTAR TABEL** diperbarui (jumlah sub-tabel usability berkurang).
