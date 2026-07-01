# MATERI UJI USABILITY TESTING — SISTEM ADMIN (CMS)
# 3 Partisipan | 10 Task | Akses: http://localhost:3002

---

## PETUNJUK FASILITATOR

1. Jelaskan bahwa yang diuji adalah **sistemnya**, bukan kemampuan partisipan.
2. Minta partisipan berpikir keras (*think aloud*) saat mengerjakan task.
3. Catat **waktu mulai dan selesai** setiap task (dalam detik).
4. Kategori penyelesaian:
   - **S (Success)** — selesai sesuai alur yang benar
   - **PS (Partial Success)** — selesai tapi dengan penyimpangan alur
   - **F (Fail)** — tidak berhasil diselesaikan
5. Catat **jumlah kesalahan** (klik salah, navigasi keliru, isi form salah sebelum diperbaiki).
6. Setelah semua task selesai, berikan **Kuesioner SUS** untuk diisi.

**Akun admin:** gunakan akun admin yang sudah tersedia.

---

## SKENARIO TASK — ADMIN

Sebelum memulai, sampaikan kepada partisipan:

> *"Anda adalah seorang staf yang baru pertama kali menggunakan sistem manajemen toko ini. Anda akan diminta menyelesaikan beberapa tugas. Kerjakan sesuai kemampuan Anda. Tidak ada jawaban benar atau salah."*

---

### Task 1 — Login ke Sistem CMS
**Instruksi kepada partisipan:**
> *"Silakan masuk ke sistem menggunakan akun admin yang telah disediakan."*

**Yang diharapkan:** partisipan berhasil login dan masuk ke halaman dashboard.

---

### Task 2 — Melihat Ringkasan Statistik Penjualan
**Instruksi:**
> *"Anda ingin mengetahui ringkasan penjualan toko hari ini, termasuk jumlah pesanan dan total pendapatan. Temukan informasi tersebut."*

**Yang diharapkan:** partisipan menemukan halaman dashboard dan melihat kartu statistik.

---

### Task 3 — Menambah Produk Baru
**Instruksi:**
> *"Tambahkan produk baru ke dalam sistem dengan informasi berikut: nama produk bebas, kategori bebas, harga bebas, stok 10."*

**Yang diharapkan:** produk berhasil ditambahkan dan muncul di daftar produk.

---

### Task 4 — Mencari Pesanan Tertentu
**Instruksi:**
> *"Cari pesanan dengan status 'Menunggu Pembayaran' dari daftar pesanan yang ada."*

**Yang diharapkan:** partisipan menemukan menu Pesanan dan menggunakan filter/pencarian.

---

### Task 5 — Memverifikasi Pembayaran Pesanan
**Instruksi:**
> *"Terdapat pesanan yang sudah mengunggah bukti pembayaran. Verifikasi dan konfirmasi pembayaran tersebut."*

**Yang diharapkan:** status pesanan berubah menjadi "Dikonfirmasi" / PAID.

---

### Task 6 — Memproses Pesanan
**Instruksi:**
> *"Setelah pembayaran dikonfirmasi, proses pesanan tersebut hingga statusnya menjadi 'Diproses'."*

**Yang diharapkan:** partisipan berhasil mengubah status pesanan ke tahap berikutnya.

---

### Task 7 — Menambah Pengumuman Baru
**Instruksi:**
> *"Buat pengumuman baru di sistem dengan judul dan isi bebas."*

**Yang diharapkan:** pengumuman berhasil tersimpan dan muncul di daftar pengumuman.

---

### Task 8 — Melihat Rekomendasi Restok
**Instruksi:**
> *"Lihat daftar produk yang direkomendasikan untuk di-restok oleh sistem."*

**Yang diharapkan:** partisipan menemukan halaman Restok dan melihat daftar rekomendasi.

---

### Task 9 — Mengedit Data Pengguna
**Instruksi:**
> *"Temukan salah satu akun pelanggan terdaftar dan ubah nomor teleponnya."*

**Yang diharapkan:** data pengguna berhasil diperbarui.

---

### Task 10 — Logout dari Sistem
**Instruksi:**
> *"Keluar dari sistem CMS."*

**Yang diharapkan:** partisipan berhasil logout dan diarahkan kembali ke halaman login.

---

## LEMBAR PENCATAT WAKTU & HASIL — ADMIN

**Partisipan:** ___________________  
**Tanggal:** ___________________  
**Waktu mulai sesi:** ___________________

| Task | Deskripsi Singkat | Waktu (detik) | Kategori (S/PS/F) | Jml Kesalahan | Catatan |
|---|---|---|---|---|---|
| T1 | Login | | | | |
| T2 | Melihat statistik dashboard | | | | |
| T3 | Menambah produk baru | | | | |
| T4 | Mencari pesanan | | | | |
| T5 | Verifikasi pembayaran | | | | |
| T6 | Memproses pesanan | | | | |
| T7 | Menambah pengumuman | | | | |
| T8 | Melihat rekomendasi restok | | | | |
| T9 | Mengedit data pengguna | | | | |
| T10 | Logout | | | | |

**Kendala yang diamati fasilitator:**
_______________________________________________
_______________________________________________

---

## KUESIONER SUS — ADMIN

**Nama Partisipan:** ___________________  
**Tanggal:** ___________________

*Berikan nilai 1–5 untuk setiap pernyataan berikut:*  
*(1 = Sangat Tidak Setuju, 5 = Sangat Setuju)*

| No. | Pernyataan | Nilai (1–5) |
|---|---|---|
| Q1 | Saya pikir saya akan sering menggunakan sistem ini. | |
| Q2 | Saya merasa sistem ini terlalu rumit untuk digunakan. | |
| Q3 | Saya rasa sistem ini mudah digunakan. | |
| Q4 | Saya membutuhkan bantuan dari orang lain untuk menggunakan sistem ini. | |
| Q5 | Saya menemukan fitur-fitur dalam sistem ini terintegrasi dengan baik. | |
| Q6 | Saya merasa terlalu banyak hal yang tidak konsisten dalam sistem ini. | |
| Q7 | Saya pikir kebanyakan orang akan mudah mempelajari sistem ini. | |
| Q8 | Saya merasa sistem ini sangat tidak praktis untuk digunakan. | |
| Q9 | Saya merasa sangat percaya diri menggunakan sistem ini. | |
| Q10 | Saya perlu belajar banyak hal sebelum bisa menggunakan sistem ini. | |

**Tanda tangan partisipan:** ___________________

---

## CARA HITUNG SKOR SUS

1. Q ganjil (Q1,Q3,Q5,Q7,Q9): skor = nilai – 1
2. Q genap (Q2,Q4,Q6,Q8,Q10): skor = 5 – nilai
3. Jumlahkan semua skor → kalikan 2,5 → hasil = skor SUS (0–100)

| Skor SUS | Grade | Adjective Rating |
|---|---|---|
| ≥ 90 | A+ | Best Imaginable |
| 80–89 | A/B | Excellent |
| 70–79 | B/C | Good |
| 60–69 | C/D | OK |
| < 60 | D/F | Poor/Awful |
