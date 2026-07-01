# MATERI UJI USABILITY TESTING — SISTEM PELANGGAN (STOREFRONT)
# 3 Partisipan | 6 Task | Akses: http://localhost:3000/id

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

**Akun pelanggan:** gunakan akun uji yang sudah disediakan, atau minta partisipan registrasi sendiri (jika Task 1 diuji).

---

## SKENARIO TASK — PELANGGAN

Sebelum memulai, sampaikan kepada partisipan:

> *"Anda adalah pelanggan yang ingin berbelanja di toko online ini. Anda akan diminta menyelesaikan beberapa tugas. Kerjakan sesuai kemampuan Anda. Tidak ada jawaban benar atau salah."*

---

### Task 1 — Registrasi Akun dan Login
**Instruksi kepada partisipan:**
> *"Buat akun baru di toko ini menggunakan email Anda, lalu masuk ke dalam akun tersebut."*

**Yang diharapkan:** akun berhasil dibuat, email verifikasi diterima, dan partisipan berhasil login.

---

### Task 2 — Mencari Produk dan Melihat Detail
**Instruksi:**
> *"Anda ingin membeli sabun mandi. Cari produk tersebut dan lihat detail salah satu produk yang muncul."*

**Yang diharapkan:** partisipan menggunakan fitur pencarian atau filter kategori dan berhasil membuka halaman detail produk.

---

### Task 3 — Menambah ke Keranjang dan Checkout
**Instruksi:**
> *"Tambahkan produk yang tadi Anda lihat ke keranjang belanja, lalu lakukan proses pemesanan (pilih metode pengambilan/pengiriman dan metode pembayaran)."*

**Yang diharapkan:** pesanan berhasil dibuat dan partisipan melihat halaman konfirmasi pesanan.

---

### Task 4 — Melihat Status Pesanan
**Instruksi:**
> *"Setelah memesan, cek status pesanan yang baru saja Anda buat."*

**Yang diharapkan:** partisipan menemukan halaman riwayat/daftar pesanan dan melihat detail status pesanan.

---

### Task 5 — Memberikan Ulasan Produk
**Instruksi:**
> *"Berikan ulasan dan penilaian bintang untuk produk yang pernah Anda beli (gunakan pesanan yang sudah berstatus selesai)."*

**Yang diharapkan:** ulasan berhasil tersimpan dan muncul di halaman detail produk.

---

### Task 6 — Menambah Alamat Pengiriman
**Instruksi:**
> *"Tambahkan alamat pengiriman baru di profil akun Anda."*

**Yang diharapkan:** alamat berhasil tersimpan dan muncul di daftar alamat.

---

## LEMBAR PENCATAT WAKTU & HASIL — PELANGGAN

**Partisipan:** ___________________  
**Tanggal:** ___________________  
**Waktu mulai sesi:** ___________________

| Task | Deskripsi Singkat | Waktu (detik) | Kategori (S/PS/F) | Jml Kesalahan | Catatan |
|---|---|---|---|---|---|
| T1 | Registrasi dan login | | | | |
| T2 | Mencari produk dan lihat detail | | | | |
| T3 | Tambah keranjang dan checkout | | | | |
| T4 | Melihat status pesanan | | | | |
| T5 | Memberikan ulasan | | | | |
| T6 | Menambah alamat | | | | |

**Kendala yang diamati fasilitator:**
_______________________________________________
_______________________________________________

---

## KUESIONER SUS — PELANGGAN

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
