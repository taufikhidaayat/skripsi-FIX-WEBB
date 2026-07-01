# DOKUMENTASI GRAPPLE - SISTEM E-COMMERCE

## Informasi Proyek
- **Nama Sistem**: Platform E-Commerce
- **Metodologi**: GRAPPLE (Guidelines for Rapid APPLication Engineering)
- **Teknologi**: Next.js (Frontend), NestJS (Backend), PostgreSQL (Database)
- **Tanggal**: April 2026

---

## Daftar Dokumen

| No | Dokumen | File | Keterangan |
|----|---------|------|------------|
| 1 | Use Case Diagram | [01_use_case_diagram.md](01_use_case_diagram.md) | Aktor & interaksi sistem |
| 2 | Activity Diagram | [02_activity_diagram.md](02_activity_diagram.md) | Alur proses bisnis |
| 3 | Class Diagram | [03_class_diagram.md](03_class_diagram.md) | Struktur kelas & relasi |
| 4 | Sequence Diagram | [04_sequence_diagram.md](04_sequence_diagram.md) | Interaksi antar komponen |
| 5 | Wireframe | [05_wireframe.md](05_wireframe.md) | Rancangan tampilan UI |
| 6 | Tabel Basis Data | [06_tabel_basis_data.md](06_tabel_basis_data.md) | Skema database lengkap |

---

## Aktor Sistem

| Aktor | Deskripsi |
|-------|-----------|
| **Customer (Pelanggan)** | Pengguna terdaftar yang dapat belanja, memesan, dan membayar |
| **Admin** | Pengelola sistem yang mengelola produk, pesanan, pembayaran |
| **System** | Sistem otomatis (notifikasi email, validasi, penjadwalan) |

---

## Modul Utama Sistem

1. **Autentikasi** - Registrasi, Login, Verifikasi Email, Reset Password
2. **Produk** - Browse, Search, Detail Produk, Rating & Review
3. **Keranjang Belanja** - Add to Cart, Update Qty, Remove Item
4. **Pemesanan** - Buat Order, Pilih Metode Pengiriman
5. **Pembayaran** - Transfer Bank, QRIS, COD, Verifikasi
6. **Pengiriman** - Tracking Status, Bukti Pengiriman
7. **Manajemen Admin** - Kelola Produk, Kategori, Brand, Pengguna
8. **Laporan & Statistik** - Penjualan, Top Produk, Metode Pembayaran
