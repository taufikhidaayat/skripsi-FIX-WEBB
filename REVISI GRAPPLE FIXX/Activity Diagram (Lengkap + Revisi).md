# ACTIVITY DIAGRAM - SISTEM E-COMMERCE
### Versi Lengkap (Sesuai Sistem Terkini)

> **Tentang dokumen ini.** Dokumen ini berisi **seluruh** activity diagram sistem secara berurutan (sama seperti di skripsi), sudah disesuaikan dengan sistem terkini. Penanda pada judul:
> - **(REVISI)** = diagram lama yang isinya diperbarui (nomor & nomor Gambar tetap sama). Ada **4**: No. 10 (Gambar 3.13), No. 15 (Gambar 3.18), No. 19 (Gambar 3.22), No. 29 (Gambar 3.32).
> - **(BARU)** = fitur baru pasca-seminar, ditambahkan di akhir bagian sebagai **Gambar 3.52a–3.52f** (No. 50–55) agar nomor Gambar lama tidak bergeser.
> - Diagram tanpa penanda = **tidak berubah** dari versi seminar.
>
> **Urutan Gambar:** Activity Diagram = Gambar 3.4 (No. 1) s/d 3.52 (No. 49), lalu tambahan 3.52a–3.52f (No. 50–55).

> **Panduan Kolom Swimlane di draw.io:**
> - Node berlabel **`Customer:`** → letakkan di kolom **Customer**
> - Node berlabel **`Admin:`** → letakkan di kolom **Admin**
> - Node berlabel **`Sistem:`** → letakkan di kolom **Sistem**
> - Node berlabel **`Database:`** → letakkan di kolom **Database**
> - Node `Start` dan `End` → letakkan di kolom aktor utama diagram

---

## AUTENTIKASI

---

## 1. Activity Diagram: Login (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Login]
    A --> B[Customer: Memasukkan Email dan Password]
    B --> C{Sistem: Memvalidasi Input}
    C -->|Tidak Valid| D[Sistem: Menampilkan Pesan Error]
    D --> B
    C -->|Valid| E{Database: Memeriksa Email Terdaftar?}
    E -->|Tidak| F[Sistem: Menampilkan Pesan Email Tidak Ditemukan]
    F --> B
    E -->|Ya| G{Sistem: Memverifikasi Password}
    G -->|Tidak| H[Sistem: Menampilkan Pesan Password Salah]
    H --> B
    G -->|Ya| I{Sistem: Memeriksa Status Verifikasi Akun}
    I -->|Belum Terverifikasi| J[Sistem: Menampilkan Pesan Akun Belum Diverifikasi]
    J --> K[Sistem: Menawarkan Kirim Ulang Email Verifikasi]
    K --> End2([Selesai])
    I -->|Sudah Terverifikasi| L{Sistem: Memeriksa Status Aktif Akun}
    L -->|Tidak Aktif| M[Sistem: Menampilkan Pesan Akun Dinonaktifkan]
    M --> End3([Selesai])
    L -->|Aktif| N[Sistem: Membuat JWT Token]
    N --> O[Sistem: Menyimpan Token di Cookie]
    O --> P[Sistem: Mengarahkan ke Halaman Utama]
    P --> End([Selesai])
```

Gambar 3.4 menjelaskan alur proses customer dalam melakukan login ke sistem. Proses dimulai saat customer membuka halaman login dan memasukkan email serta password. Sistem memvalidasi input yang dimasukkan. Apabila tidak valid, sistem menampilkan pesan error dan meminta customer mengisi ulang. Jika valid, sistem memeriksa apakah email terdaftar di database. Apabila tidak ditemukan, sistem menampilkan pesan email tidak ditemukan. Jika terdaftar, sistem memverifikasi kesesuaian password. Apabila password salah, sistem menampilkan pesan peringatan. Jika benar, sistem memeriksa status verifikasi akun. Akun yang belum diverifikasi akan mendapatkan pemberitahuan beserta tawaran untuk mengirim ulang email verifikasi. Apabila sudah terverifikasi, sistem memeriksa status aktif akun. Jika tidak aktif, sistem menampilkan pesan akun dinonaktifkan. Jika aktif, sistem membuat JWT token, menyimpannya di cookie, lalu mengarahkan customer ke halaman utama.

---

## 2. Activity Diagram: Login (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Login CMS]
    A --> B[Admin: Memasukkan Email dan Password]
    B --> C{Sistem: Memvalidasi Input}
    C -->|Tidak Valid| D[Sistem: Menampilkan Pesan Error]
    D --> B
    C -->|Valid| E{Database: Memeriksa Email Terdaftar?}
    E -->|Tidak| F[Sistem: Menampilkan Pesan Email Tidak Ditemukan]
    F --> B
    E -->|Ya| G{Sistem: Memverifikasi Password}
    G -->|Tidak| H[Sistem: Menampilkan Pesan Password Salah]
    H --> B
    G -->|Ya| I{Sistem: Memeriksa Role Akun}
    I -->|Bukan Admin| J[Sistem: Menampilkan Pesan Akses Ditolak]
    J --> End2([Selesai])
    I -->|Admin| K[Sistem: Membuat JWT Token]
    K --> L[Sistem: Menyimpan Token di Cookie]
    L --> M[Sistem: Mengarahkan ke Dashboard Admin]
    M --> End([Selesai])
```

Gambar 3.5 menjelaskan alur proses admin dalam melakukan login ke halaman CMS. Proses dimulai saat admin membuka halaman login CMS dan memasukkan email serta password. Sistem memvalidasi input tersebut. Apabila tidak valid, sistem menampilkan pesan error. Jika valid, sistem memeriksa keberadaan email di database. Jika tidak ditemukan, sistem menampilkan pesan email tidak ditemukan. Jika ditemukan, sistem memverifikasi password. Apabila password salah, sistem menampilkan pesan peringatan. Jika cocok, sistem memeriksa role akun. Apabila bukan admin, sistem menampilkan pesan akses ditolak. Jika akun adalah admin, sistem membuat JWT token, menyimpannya di cookie, lalu mengarahkan admin ke halaman dashboard.

---

## 3. Activity Diagram: Registrasi

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Registrasi]
    A --> B[Customer: Mengisi Form Registrasi\nNama, Email, Password, Telepon,\nTanggal Lahir, Jenis Kelamin, Alamat]
    B --> C{Sistem: Memvalidasi Form}
    C -->|Tidak Valid| D[Sistem: Menampilkan Pesan Error Validasi]
    D --> B
    C -->|Valid| E{Database: Memeriksa Email Sudah Terdaftar?}
    E -->|Ya| F[Sistem: Menampilkan Pesan Email Sudah Digunakan]
    F --> B
    E -->|Tidak| G[Database: Menyimpan Data User dengan isVerified = false]
    G --> H[Sistem: Membuat Token Verifikasi]
    H --> I[Sistem: Mengirimkan Email Verifikasi]
    I --> J[Sistem: Menampilkan Pesan Cek Email Anda]
    J --> End([Selesai])
```

Gambar 3.6 menggambarkan alur proses registrasi akun customer baru. Proses dimulai saat customer membuka halaman registrasi dan mengisi formulir yang mencakup nama, email, password, nomor telepon, tanggal lahir, jenis kelamin, dan alamat. Sistem memvalidasi data yang dimasukkan. Apabila tidak valid, sistem menampilkan pesan error validasi. Jika valid, sistem memeriksa apakah email sudah terdaftar di database. Jika sudah digunakan, sistem menampilkan pesan email sudah dipakai. Jika belum terdaftar, database menyimpan data pengguna baru dengan status belum terverifikasi, kemudian sistem membuat token verifikasi dan mengirimkan email verifikasi kepada customer. Proses selesai dengan sistem menampilkan pesan untuk memeriksa email.

---

## 4. Activity Diagram: Verifikasi Email

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Email]
    A --> B[Customer: Mengklik Link Verifikasi]
    B --> C{Sistem: Memvalidasi Token dan Masa Berlaku}
    C -->|Tidak Valid| D[Sistem: Menampilkan Pesan Link Tidak Valid atau Kadaluarsa]
    D --> E{Customer: Meminta Kirim Ulang?}
    E -->|Ya| F[Sistem: Mengirimkan Ulang Email Verifikasi]
    F --> A
    E -->|Tidak| End2([Selesai])
    C -->|Valid| G[Database: Memperbarui isVerified Menjadi True]
    G --> H[Sistem: Menampilkan Pesan Akun Berhasil Diverifikasi]
    H --> I[Sistem: Mengarahkan ke Halaman Login]
    I --> End([Selesai])
```

Gambar 3.7 menjelaskan alur proses verifikasi email setelah customer melakukan registrasi. Proses dimulai saat customer membuka email dan mengklik tautan verifikasi yang dikirimkan oleh sistem. Sistem memvalidasi token beserta masa berlakunya. Apabila token tidak valid atau sudah kadaluarsa, sistem menampilkan pesan peringatan dan customer dapat memilih untuk meminta pengiriman ulang email verifikasi. Jika token valid, database memperbarui status isVerified menjadi true, sistem menampilkan pesan akun berhasil diverifikasi, kemudian mengarahkan customer ke halaman login.

---

## 5. Activity Diagram: Logout (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Mengklik Tombol Logout]
    A --> B[Sistem: Menghapus JWT Token dari Cookie]
    B --> C[Sistem: Menghapus Sesi Pengguna]
    C --> D[Sistem: Mengarahkan ke Halaman Login]
    D --> End([Selesai])
```

Gambar 3.8 menggambarkan alur proses logout yang dilakukan oleh customer. Proses dimulai saat customer mengklik tombol logout. Sistem menghapus JWT token dari cookie dan menghapus sesi pengguna. Setelah itu, sistem mengarahkan customer kembali ke halaman login.

---

## 6. Activity Diagram: Logout (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Mengklik Tombol Logout]
    A --> B[Sistem: Menghapus JWT Token dari Cookie]
    B --> C[Sistem: Menghapus Sesi Admin]
    C --> D[Sistem: Mengarahkan ke Halaman Login CMS]
    D --> End([Selesai])
```

Gambar 3.9 menggambarkan alur proses logout yang dilakukan oleh admin. Proses dimulai saat admin mengklik tombol logout pada halaman CMS. Sistem menghapus JWT token dari cookie dan menghapus sesi admin. Setelah itu, sistem mengarahkan admin kembali ke halaman login CMS.

---

## 7. Activity Diagram: Reset Password

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Lupa Password]
    A --> B[Customer: Memasukkan Email]
    B --> C{Database: Memeriksa Email Terdaftar?}
    C -->|Tidak| D[Sistem: Menampilkan Pesan Email Tidak Ditemukan]
    D --> B
    C -->|Ya| E[Sistem: Membuat Token Reset Password]
    E --> F[Sistem: Mengirimkan Email Link Reset Password]
    F --> G[Customer: Membuka Email dan Mengklik Link Reset]
    G --> H{Sistem: Memvalidasi Token dan Masa Berlaku}
    H -->|Tidak Valid| I[Sistem: Menampilkan Pesan Link Tidak Valid atau Kadaluarsa]
    I --> End2([Selesai])
    H -->|Valid| J[Sistem: Menampilkan Form Password Baru]
    J --> K[Customer: Memasukkan Password Baru dan Konfirmasi]
    K --> L{Sistem: Memvalidasi Password Baru}
    L -->|Tidak Valid| M[Sistem: Menampilkan Pesan Error Validasi]
    M --> K
    L -->|Valid| N[Database: Memperbarui Password]
    N --> O[Database: Menonaktifkan Token Reset]
    O --> P[Sistem: Menampilkan Pesan Password Berhasil Diubah]
    P --> Q[Sistem: Mengarahkan ke Halaman Login]
    Q --> End([Selesai])
```

Gambar 3.10 menjelaskan alur proses reset password yang dapat dilakukan customer ketika lupa kata sandi. Proses dimulai saat customer membuka halaman lupa password dan memasukkan alamat email. Sistem memeriksa apakah email tersebut terdaftar di database. Jika tidak ditemukan, sistem menampilkan pesan peringatan. Jika terdaftar, sistem membuat token reset password dan mengirimkan tautan reset ke email customer. Customer membuka email dan mengklik tautan yang dikirimkan, kemudian sistem memvalidasi token dan masa berlakunya. Apabila tidak valid atau kadaluarsa, sistem menampilkan pesan peringatan. Jika valid, sistem menampilkan formulir password baru. Customer memasukkan password baru dan konfirmasinya, lalu sistem memvalidasi input tersebut. Jika valid, database memperbarui password dan menonaktifkan token reset. Proses selesai dengan sistem menampilkan notifikasi password berhasil diubah dan mengarahkan customer ke halaman login.

---

## PRODUK - SISI CUSTOMER

---

## 8. Activity Diagram: Melihat Daftar Produk

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Produk]
    A --> B[Sistem: Mengirimkan Permintaan Data Produk]
    B --> C[Database: Mengirimkan Data Produk]
    C --> D[Sistem: Menampilkan Daftar Produk]
    D --> E{Customer: Ingin Memfilter Produk?}
    E -->|Ya| F[Customer: Memilih Filter Kategori / Brand / Harga]
    F --> G[Sistem: Menerapkan Filter]
    G --> H[Database: Mengirimkan Data Produk Sesuai Filter]
    H --> I[Sistem: Menampilkan Produk Sesuai Filter]
    E -->|Tidak| I
    I --> J{Sistem: Menemukan Produk?}
    J -->|Tidak| K[Sistem: Menampilkan Pesan Produk Tidak Ditemukan]
    J -->|Ya| L[Sistem: Menampilkan Daftar Produk dengan Pagination]
    K --> End([Selesai])
    L --> End
```

Gambar 3.11 menjelaskan alur proses customer dalam melihat daftar produk. Proses dimulai saat customer membuka halaman produk. Sistem mengirimkan permintaan data produk ke database dan menampilkan daftar produk yang tersedia. Apabila customer ingin memfilter produk, customer dapat memilih filter berdasarkan kategori, brand, atau rentang harga. Sistem menerapkan filter tersebut dan mengambil data yang sesuai dari database. Jika tidak ditemukan produk yang sesuai, sistem menampilkan pesan produk tidak ditemukan. Jika ditemukan, sistem menampilkan daftar produk dengan pagination.

---

## 9. Activity Diagram: Mencari Produk

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Mengklik Kolom Pencarian]
    A --> B[Customer: Memasukkan Kata Kunci Pencarian]
    B --> C{Sistem: Memeriksa Kata Kunci Kosong?}
    C -->|Ya| D[Sistem: Menampilkan Pesan Masukkan Kata Kunci]
    D --> B
    C -->|Tidak| E[Sistem: Mengirimkan Permintaan Pencarian]
    E --> F[Database: Mencari Produk Berdasarkan Kata Kunci]
    F --> G{Sistem: Menemukan Hasil Pencarian?}
    G -->|Tidak| H[Sistem: Menampilkan Pesan Produk Tidak Ditemukan]
    G -->|Ya| I[Sistem: Menampilkan Hasil Pencarian]
    H --> End([Selesai])
    I --> End
```

Gambar 3.12 menjelaskan alur proses customer dalam mencari produk menggunakan kolom pencarian. Proses dimulai saat customer mengklik kolom pencarian dan memasukkan kata kunci. Sistem memeriksa apakah kata kunci yang dimasukkan kosong. Jika kosong, sistem menampilkan pesan untuk memasukkan kata kunci. Jika tidak kosong, sistem mengirimkan permintaan pencarian ke database. Apabila tidak ditemukan produk yang sesuai, sistem menampilkan pesan produk tidak ditemukan. Jika ditemukan, sistem menampilkan hasil pencarian kepada customer.

---

## 10. Activity Diagram: Melihat Detail Produk (REVISI)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Detail Produk]
    A --> B[Database: Mengambil Data Produk]
    B --> C[Sistem: Menampilkan Nama, Harga, Stok, Foto,\nDeskripsi, Kategori, Brand, Rating]
    C --> D{Sistem: Ada Diskon / Harga Grosir?}
    D -->|Ya| E[Sistem: Menampilkan Harga Diskon / Info Grosir]
    D -->|Tidak| F[Sistem: Menampilkan Harga Normal]
    E --> G[Sistem: Menampilkan Produk 'Sering Dibeli Bersamaan']
    F --> G
    G --> H{Customer: Memilih Aksi}
    H -->|Tambah ke Keranjang| I{Sistem: Cek Login dan Stok}
    I -->|Gagal| J[Sistem: Arahkan Login / Pesan Stok Habis]
    I -->|Berhasil| K[Database: Menyimpan Item ke Keranjang]
    H -->|Beli Sekarang| L[Sistem: Membuka Modal Checkout Langsung]
    H -->|Tambah/Hapus Wishlist| M{Sistem: Sudah Login?}
    M -->|Tidak| N[Sistem: Mengarahkan ke Halaman Login]
    M -->|Ya| O[Database: Menyimpan/Menghapus Produk di Wishlist]
    K --> End([Selesai])
    L --> End
    O --> End
    J --> End
    N --> End
```

Gambar 3.13 menjelaskan alur proses customer dalam melihat detail informasi produk. Sistem mengambil data produk dari database dan menampilkan nama, harga, stok, foto, deskripsi, kategori, brand, rating, serta informasi diskon dan harga grosir apabila tersedia. Pada bagian bawah halaman, sistem juga menampilkan rekomendasi produk **"Sering Dibeli Bersamaan"**. Dari halaman ini customer dapat memilih tiga aksi: menambahkan produk ke keranjang (sistem memeriksa status login dan kecukupan stok), **Beli Sekarang** yang langsung membuka modal checkout tanpa melalui keranjang, atau menambah/menghapus produk dari **Wishlist** (memerlukan login). *(Revisi dari versi seminar: penambahan tombol Wishlist, fitur Beli Sekarang, dan rekomendasi "Sering Dibeli Bersamaan".)*

---

## 11. Activity Diagram: Melihat Rating dan Review Produk

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Detail Produk]
    A --> B[Customer: Menggulir ke Bagian Rating dan Review]
    B --> C[Sistem: Mengirimkan Permintaan Data Review]
    C --> D[Database: Mengirimkan Data Review Produk]
    D --> E{Sistem: Menemukan Review?}
    E -->|Tidak| F[Sistem: Menampilkan Pesan Belum Ada Review]
    E -->|Ya| G[Sistem: Menampilkan Rata-rata Rating dan Daftar Review]
    G --> H{Customer: Ingin Memfilter Berdasarkan Bintang?}
    H -->|Ya| I[Customer: Memilih Rating Bintang]
    I --> J[Sistem: Menampilkan Review Sesuai Filter Bintang]
    H -->|Tidak| End([Selesai])
    F --> End
    J --> End
```

Gambar 3.14 menjelaskan alur proses customer dalam melihat rating dan ulasan produk. Proses dimulai saat customer membuka halaman detail produk dan menggulir ke bagian rating dan review. Sistem mengambil data review dari database. Apabila belum ada review, sistem menampilkan pesan belum ada ulasan. Jika ada, sistem menampilkan rata-rata rating beserta daftar ulasan. Customer juga dapat memfilter ulasan berdasarkan jumlah bintang tertentu untuk melihat ulasan yang lebih spesifik.

---

## KERANJANG BELANJA

---

## 12. Activity Diagram: Menambahkan Produk ke Keranjang

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Mengklik Tombol Tambah ke Keranjang]
    A --> B{Sistem: Memeriksa Status Login Customer}
    B -->|Belum Login| C[Sistem: Mengarahkan ke Halaman Login]
    C --> End2([Selesai])
    B -->|Sudah Login| D[Customer: Memilih Jumlah Produk]
    D --> E{Sistem: Memeriksa Kecukupan Stok}
    E -->|Tidak Mencukupi| F[Sistem: Menampilkan Pesan Stok Tidak Mencukupi]
    F --> End3([Selesai])
    E -->|Mencukupi| G[Sistem: Mengirimkan Permintaan Tambah Keranjang]
    G --> H{Database: Memeriksa Produk Sudah Ada di Keranjang?}
    H -->|Ya| I[Database: Memperbarui Jumlah Produk di Keranjang]
    H -->|Tidak| J[Database: Menyimpan Item Baru ke Keranjang]
    I --> K[Sistem: Menampilkan Notifikasi Keranjang Diperbarui]
    J --> K
    K --> End([Selesai])
```

Gambar 3.15 menggambarkan alur proses customer dalam menambahkan produk ke keranjang belanja. Proses dimulai saat customer mengklik tombol tambah ke keranjang. Sistem memeriksa status login customer. Apabila belum login, sistem mengarahkan ke halaman login. Jika sudah login, customer memilih jumlah produk yang diinginkan. Sistem memeriksa kecukupan stok. Jika tidak mencukupi, sistem menampilkan pesan peringatan. Jika mencukupi, sistem mengirimkan permintaan ke database. Apabila produk sudah ada di keranjang, database memperbarui jumlahnya. Jika belum ada, database menyimpan item baru. Sistem kemudian menampilkan notifikasi keranjang telah diperbarui.

---

## 13. Activity Diagram: Mengubah Jumlah Produk di Keranjang

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Keranjang Belanja]
    A --> B[Customer: Mengubah Jumlah Item]
    B --> C{Sistem: Memvalidasi Jumlah}
    C -->|Tidak Valid| D[Sistem: Menampilkan Pesan Jumlah Tidak Valid]
    D --> B
    C -->|Valid| E{Sistem: Memeriksa Kecukupan Stok}
    E -->|Tidak Mencukupi| F[Sistem: Menampilkan Pesan Stok Tidak Mencukupi]
    F --> B
    E -->|Mencukupi| G[Sistem: Mengirimkan Permintaan Perbarui Keranjang]
    G --> H[Database: Memperbarui Jumlah Item di Keranjang]
    H --> I[Sistem: Menghitung Ulang Total Harga]
    I --> J[Sistem: Menampilkan Keranjang yang Diperbarui]
    J --> End([Selesai])
```

Gambar 3.16 menjelaskan alur proses customer dalam mengubah jumlah produk di keranjang belanja. Proses dimulai saat customer membuka keranjang belanja dan mengubah jumlah item. Sistem memvalidasi jumlah yang dimasukkan. Jika tidak valid, sistem menampilkan pesan jumlah tidak valid. Jika valid, sistem memeriksa kecukupan stok. Apabila stok tidak mencukupi, sistem menampilkan pesan peringatan. Jika mencukupi, database memperbarui jumlah item di keranjang, sistem menghitung ulang total harga, dan menampilkan keranjang yang sudah diperbarui.

---

## 14. Activity Diagram: Menghapus Produk dari Keranjang

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Keranjang Belanja]
    A --> B[Customer: Mengklik Tombol Hapus pada Item]
    B --> C{Customer: Mengkonfirmasi Penghapusan?}
    C -->|Tidak| D[Sistem: Membatalkan Penghapusan]
    D --> End2([Selesai])
    C -->|Ya| E[Sistem: Mengirimkan Permintaan Hapus Item]
    E --> F[Database: Menghapus Item dari Keranjang]
    F --> G[Sistem: Menghitung Ulang Total Harga]
    G --> H{Sistem: Memeriksa Keranjang Kosong?}
    H -->|Ya| I[Sistem: Menampilkan Pesan Keranjang Kosong]
    H -->|Tidak| J[Sistem: Menampilkan Keranjang yang Diperbarui]
    I --> End([Selesai])
    J --> End
```

Gambar 3.17 menggambarkan alur proses customer dalam menghapus produk dari keranjang belanja. Proses dimulai saat customer membuka keranjang dan mengklik tombol hapus pada item tertentu. Sistem meminta konfirmasi penghapusan. Apabila customer membatalkan, sistem membatalkan aksi tersebut. Jika customer mengkonfirmasi, database menghapus item dari keranjang dan sistem menghitung ulang total harga. Jika keranjang menjadi kosong, sistem menampilkan pesan keranjang kosong. Jika masih ada item lain, sistem menampilkan keranjang yang sudah diperbarui.

---

## PEMESANAN - CUSTOMER

---

## 15. Activity Diagram: Melakukan Checkout dan Membuat Pesanan (REVISI)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Checkout]
    A --> B[Customer: Memilih Tipe Pesanan]
    B --> C{Tipe Pesanan?}
    C -->|Delivery| D[Customer: Memilih/Mengisi Alamat dan Titik Lokasi pada Peta]
    D --> E{Sistem: Hitung Jarak dan Cek Radius Pengiriman}
    E -->|Di Luar Jangkauan| F[Sistem: Menampilkan Pesan Di Luar Area]
    F --> B
    E -->|Dalam Jangkauan| G{Sistem: Cek Minimum Pembelian Delivery}
    G -->|Belum Terpenuhi| H[Sistem: Menampilkan Pesan Minimum Belum Tercapai]
    H --> B
    G -->|Terpenuhi| I[Sistem: Menampilkan Ringkasan Pesanan]
    C -->|Pickup| I
    I --> J{Customer: Gunakan Poin?}
    J -->|Ya| K[Customer: Memasukkan Jumlah Poin\nSistem: Batasi Maks 50% Subtotal dan Saldo Poin]
    J -->|Tidak| L{Sistem: Cek Kelayakan Diskon Pelanggan Baru}
    K --> L
    L -->|Berhak| M[Sistem: Menerapkan Diskon Pembelian Pertama]
    L -->|Tidak| N[Customer: Memilih Metode Pembayaran]
    M --> N
    N --> O[Customer: Mengonfirmasi Pesanan]
    O --> P[Database: Membuat Pesanan dan Item, Kurangi Stok,\nKurangi Saldo Poin, Kosongkan Keranjang]
    P --> Q[Sistem: Mengarahkan ke Halaman Detail Pesanan]
    Q --> End([Selesai])
```

Gambar 3.18 menjelaskan alur proses customer dalam melakukan checkout dan membuat pesanan. Customer memilih tipe pesanan (pickup atau delivery). Untuk delivery, sistem menghitung jarak, memeriksa radius pengiriman, serta minimum pembelian; apabila di luar jangkauan atau minimum belum terpenuhi, sistem menampilkan pesan dan customer dapat menyesuaikan kembali. **(Revisi)** Sebelum memilih metode pembayaran, customer dapat **menukar Poin Loyalty** sebagai potongan harga, dengan batas **maksimal 50% dari subtotal** dan tidak melebihi saldo poin. Sistem juga memeriksa **kelayakan diskon pelanggan baru** dan menerapkannya otomatis. Saat pesanan dibuat, sistem menyimpan data pesanan beserta itemnya, mengurangi stok produk, **mengurangi saldo poin** yang ditukar, dan mengosongkan keranjang, lalu mengarahkan customer ke halaman detail pesanan. *(Revisi dari versi seminar: penambahan penukaran Poin dan diskon pelanggan baru pada proses checkout.)*

---

## 16. Activity Diagram: Melihat Daftar Pesanan (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Pesanan Saya]
    A --> B[Sistem: Mengirimkan Permintaan Data Pesanan]
    B --> C[Database: Mengirimkan Data Pesanan Customer]
    C --> D{Sistem: Menemukan Pesanan?}
    D -->|Tidak| E[Sistem: Menampilkan Pesan Belum Ada Pesanan]
    E --> End([Selesai])
    D -->|Ya| F[Sistem: Menampilkan Daftar Pesanan\nOrder ID, Tanggal, Status, Total]
    F --> G{Customer: Ingin Memfilter Status Pesanan?}
    G -->|Ya| H[Customer: Memilih Filter Status]
    H --> I[Sistem: Menampilkan Pesanan Sesuai Filter]
    I --> End
    G -->|Tidak| End
```

Gambar 3.19 menjelaskan alur proses customer dalam melihat daftar pesanannya. Proses dimulai saat customer membuka halaman pesanan saya. Sistem mengambil data pesanan milik customer dari database. Apabila tidak ada pesanan, sistem menampilkan pesan belum ada pesanan. Jika ada, sistem menampilkan daftar pesanan yang mencakup ID pesanan, tanggal, status, dan total harga. Customer juga dapat memfilter pesanan berdasarkan status untuk memudahkan pencarian.

---

## 17. Activity Diagram: Melihat Detail Pesanan (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Memilih Salah Satu Pesanan]
    A --> B[Sistem: Mengirimkan Permintaan Detail Pesanan]
    B --> C[Database: Mengirimkan Data Detail Pesanan]
    C --> D[Sistem: Menampilkan Detail Pesanan\nItem, Jumlah, Harga, Status, Riwayat Perubahan Status]
    D --> E{Sistem: Memeriksa Bukti Pembayaran?}
    E -->|Ada| F[Sistem: Menampilkan Foto Bukti Pembayaran]
    E -->|Tidak Ada| G[Sistem: Menampilkan Instruksi Pembayaran]
    F --> End([Selesai])
    G --> End
```

Gambar 3.20 menjelaskan alur proses customer dalam melihat detail sebuah pesanan. Proses dimulai saat customer memilih salah satu pesanan dari daftar. Sistem mengambil data detail pesanan dari database dan menampilkannya, mencakup item pesanan, jumlah, harga, status, dan riwayat perubahan status. Sistem juga memeriksa apakah terdapat bukti pembayaran. Jika ada, sistem menampilkan foto bukti pembayaran. Jika belum ada, sistem menampilkan instruksi pembayaran kepada customer.

---

## 18. Activity Diagram: Membatalkan Pesanan (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Detail Pesanan]
    A --> B{Sistem: Memeriksa Status Pesanan Masih PENDING?}
    B -->|Tidak| C[Sistem: Menampilkan Pesan Pesanan Tidak Dapat Dibatalkan]
    C --> End2([Selesai])
    B -->|Ya| D[Customer: Mengklik Tombol Batalkan Pesanan]
    D --> E{Customer: Mengkonfirmasi Pembatalan?}
    E -->|Tidak| F[Sistem: Mengarahkan Kembali ke Detail Pesanan]
    F --> End3([Selesai])
    E -->|Ya| G[Sistem: Mengirimkan Permintaan Pembatalan]
    G --> H[Database: Memperbarui Status Pesanan Menjadi CANCELLED]
    H --> I[Database: Mengembalikan Stok Produk]
    I --> J[Sistem: Menampilkan Notifikasi Pesanan Berhasil Dibatalkan]
    J --> End([Selesai])
```

Gambar 3.21 menjelaskan alur proses customer dalam membatalkan pesanan. Proses dimulai saat customer membuka detail pesanan. Sistem memeriksa apakah status pesanan masih PENDING. Apabila sudah melewati status tersebut, sistem menampilkan pesan pesanan tidak dapat dibatalkan. Jika masih PENDING, tombol batalkan pesanan ditampilkan. Setelah customer mengklik tombol tersebut, sistem meminta konfirmasi pembatalan. Jika customer membatalkan aksi, sistem kembali ke halaman detail pesanan. Jika mengkonfirmasi, database memperbarui status pesanan menjadi CANCELLED, mengembalikan stok produk, dan sistem menampilkan notifikasi pembatalan berhasil.

---

## PEMBAYARAN

---

## 19. Activity Diagram: Melakukan Pembayaran (Transfer Bank / QRIS) (REVISI)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Sistem: Menampilkan Instruksi Pembayaran\nNomor Rekening / Kode QRIS Sesuai Metode]
    A --> B{Customer: Ganti Metode Pembayaran?}
    B -->|Ya| C{Sistem: Cek Batas Ganti\nMaks 3x per Pesanan, Jeda 5 Menit}
    C -->|Melebihi Batas| D[Sistem: Menampilkan Pesan Tunggu / Batas Tercapai]
    D --> A
    C -->|Diizinkan| E[Database: Memperbarui Metode Pembayaran]
    E --> A
    B -->|Tidak| F[Customer: Mengunggah Foto Bukti Pembayaran]
    F --> G{Sistem: Memvalidasi Format dan Ukuran File}
    G -->|Tidak Valid| Herr[Sistem: Menampilkan Pesan Error]
    Herr --> F
    G -->|Valid| I[Sistem: Mengunggah Bukti ke Cloudinary]
    I --> J[Database: Menyimpan Bukti dan Status Pembayaran PENDING]
    J --> K[Sistem: Menampilkan Pesan Menunggu Verifikasi Admin]
    K --> End([Selesai])
```

Gambar 3.22 menjelaskan alur proses customer dalam melakukan pembayaran melalui transfer bank atau QRIS. Sistem menampilkan instruksi pembayaran sesuai metode yang dipilih, berupa nomor rekening atau kode QRIS. **(Revisi)** Sebelum mengunggah bukti, customer dapat **mengganti metode pembayaran**, namun sistem membatasi penggantian **maksimal 3 kali per pesanan, dengan jeda 5 menit antar penggantian**. Selanjutnya customer mengunggah foto bukti pembayaran; sistem memvalidasi format dan ukuran file, mengunggah bukti ke Cloudinary, menyimpan data, dan memperbarui status pembayaran menjadi PENDING untuk menunggu verifikasi admin. *(Revisi dari versi seminar: penambahan fitur ganti metode pembayaran dengan batas 3 kali per pesanan dan jeda 5 menit antar penggantian.)*

---

## 20. Activity Diagram: Memverifikasi Pembayaran (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Daftar Pembayaran Pending]
    A --> B[Sistem: Mengirimkan Permintaan Data Pembayaran]
    B --> C[Database: Mengirimkan Data Pembayaran Pending]
    C --> D[Admin: Memilih Pembayaran yang Akan Diverifikasi]
    D --> E[Sistem: Menampilkan Detail Pembayaran dan Bukti Transfer]
    E --> F{Admin: Memeriksa Validitas Pembayaran?}
    F -->|Valid| G[Admin: Mengklik Tombol Konfirmasi Pembayaran]
    G --> H[Database: Memperbarui Status Pembayaran Menjadi CONFIRMED]
    H --> I[Database: Memperbarui Status Pesanan Menjadi PAID]
    I --> J[Sistem: Menampilkan Notifikasi Pembayaran Dikonfirmasi]
    J --> End([Selesai])
    F -->|Tidak Valid| K[Admin: Mengklik Tombol Tolak Pembayaran]
    K --> L[Admin: Memasukkan Alasan Penolakan]
    L --> M[Database: Memperbarui Status Pembayaran Menjadi REJECTED]
    M --> N[Sistem: Menampilkan Notifikasi Pembayaran Ditolak]
    N --> End
```

Gambar 3.23 menjelaskan alur proses admin dalam memverifikasi pembayaran yang masuk. Proses dimulai saat admin membuka daftar pembayaran yang berstatus pending. Sistem mengambil data tersebut dari database dan admin memilih pembayaran yang akan diverifikasi. Sistem menampilkan detail pembayaran beserta foto bukti transfer. Admin kemudian memeriksa validitas pembayaran. Apabila pembayaran valid, admin mengklik tombol konfirmasi dan database memperbarui status pembayaran menjadi CONFIRMED serta status pesanan menjadi PAID. Jika pembayaran tidak valid, admin mengklik tombol tolak dan memasukkan alasan penolakan, kemudian database memperbarui status pembayaran menjadi REJECTED. Sistem menampilkan notifikasi sesuai hasil verifikasi.

---

## PENGIRIMAN DAN STATUS PESANAN

---

## 21. Activity Diagram: Melihat Status Pesanan (Customer)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Detail Pesanan]
    A --> B[Sistem: Mengirimkan Permintaan Status Pesanan]
    B --> C[Database: Mengirimkan Data Status dan Riwayat Pesanan]
    C --> D[Sistem: Menampilkan Status Terkini dan Timeline Riwayat Pesanan]
    D --> E{Sistem: Memeriksa Status Pesanan DELIVERED?}
    E -->|Ya| F[Sistem: Menampilkan Foto Bukti Pengiriman]
    E -->|Tidak| G[Sistem: Menampilkan Progress Pesanan]
    F --> End([Selesai])
    G --> End
```

Gambar 3.24 menjelaskan alur proses customer dalam melihat status pesanan secara real-time. Proses dimulai saat customer membuka detail pesanan. Sistem mengambil data status dan riwayat pesanan dari database, kemudian menampilkan status terkini beserta timeline riwayat perubahan status. Apabila status pesanan sudah DELIVERED, sistem juga menampilkan foto bukti pengiriman. Jika belum, sistem menampilkan progress pesanan yang sedang berjalan kepada customer.

---

## 22. Activity Diagram: Memproses dan Mengirim Pesanan (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Daftar Pesanan Berstatus PAID]
    A --> B[Sistem: Mengirimkan Permintaan Data Pesanan]
    B --> C[Database: Mengirimkan Data Pesanan PAID]
    C --> D[Admin: Memilih Pesanan yang Akan Diproses]
    D --> E[Admin: Mengklik Tombol Proses Pesanan]
    E --> F[Database: Memperbarui Status Menjadi PROCESSING]
    F --> G[Admin: Menyiapkan Barang Pesanan]
    G --> H{Sistem: Memeriksa Tipe Pesanan?}
    H -->|Pickup| I[Admin: Mengklik Tombol Siap Diambil]
    I --> J[Database: Memperbarui Status Menjadi READY FOR PICKUP]
    J --> K[Sistem: Menampilkan Notifikasi Pesanan Siap Diambil]
    K --> End([Selesai])
    H -->|Delivery| L[Admin: Mengklik Tombol Kirim Pesanan]
    L --> M[Sistem: Melakukan Pengecekan Pra-Pengiriman]
    M --> N[Database: Memperbarui Status Menjadi ON DELIVERY]
    N --> O[Sistem: Menampilkan Notifikasi Pesanan Sedang Dikirim]
    O --> End
```

Gambar 3.25 menggambarkan alur proses admin dalam memproses dan mengirim pesanan. Proses dimulai saat admin membuka daftar pesanan berstatus PAID dan memilih pesanan yang akan diproses. Admin mengklik tombol proses pesanan dan database memperbarui status menjadi PROCESSING. Setelah admin menyiapkan barang, sistem memeriksa tipe pesanan. Untuk pesanan bertipe pickup, admin mengklik tombol siap diambil dan database memperbarui status menjadi READY FOR PICKUP. Untuk pesanan bertipe delivery, admin mengklik tombol kirim pesanan, sistem melakukan pengecekan pra-pengiriman, kemudian database memperbarui status menjadi ON DELIVERY. Sistem menampilkan notifikasi sesuai hasil pembaruan status.

---

## 23. Activity Diagram: Menandai Pesanan Terkirim dan Menyelesaikan (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Detail Pesanan\nStatus ON DELIVERY atau READY FOR PICKUP]
    A --> B[Admin: Mengklik Tombol Tandai Terkirim]
    B --> C[Admin: Mengunggah Foto Bukti Pengiriman]
    C --> D{Sistem: Memvalidasi Format File}
    D -->|Tidak Valid| E[Sistem: Menampilkan Pesan Format Tidak Didukung]
    E --> C
    D -->|Valid| F[Sistem: Mengunggah Foto ke Server]
    F --> G[Database: Menyimpan URL Bukti Pengiriman]
    G --> H[Database: Memperbarui Status Pesanan Menjadi DELIVERED]
    H --> I[Database: Menyimpan Waktu Pengiriman Diterima]
    I --> J[Admin: Mengklik Tombol Selesaikan Pesanan]
    J --> K[Database: Memperbarui Status Pesanan Menjadi COMPLETED]
    K --> L[Database: Menyimpan Riwayat Perubahan Status]
    L --> M[Sistem: Menampilkan Notifikasi Pesanan Berhasil Diselesaikan]
    M --> End([Selesai])
```

Gambar 3.26 menjelaskan alur proses admin dalam menandai pesanan sebagai terkirim dan menyelesaikannya. Proses dimulai saat admin membuka detail pesanan yang berstatus ON DELIVERY atau READY FOR PICKUP dan mengklik tombol tandai terkirim. Admin mengunggah foto bukti pengiriman. Sistem memvalidasi format file yang diunggah. Apabila tidak valid, sistem menampilkan pesan format tidak didukung. Jika valid, sistem mengunggah foto ke server dan database menyimpan URL bukti pengiriman serta memperbarui status pesanan menjadi DELIVERED beserta waktu pengirimannya. Selanjutnya admin mengklik tombol selesaikan pesanan, database memperbarui status menjadi COMPLETED, menyimpan riwayat perubahan status, dan sistem menampilkan notifikasi pesanan berhasil diselesaikan.

---

## PROFIL DAN AKUN CUSTOMER

---

## 24. Activity Diagram: Melihat Profil Akun

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Menu Profil]
    A --> B{Sistem: Memeriksa Status Login Customer}
    B -->|Belum Login| C[Sistem: Mengarahkan ke Halaman Login]
    C --> End2([Selesai])
    B -->|Sudah Login| D[Sistem: Mengirimkan Permintaan Data Profil]
    D --> E[Database: Mengirimkan Data Profil Customer]
    E --> F[Sistem: Menampilkan Data Profil\nNama, Email, Telepon, Tanggal Lahir, Jenis Kelamin, Foto Profil]
    F --> End([Selesai])
```

Gambar 3.27 menggambarkan alur proses customer dalam melihat profil akun. Proses dimulai saat customer membuka menu profil. Sistem memeriksa status login customer. Apabila belum login, sistem mengarahkan ke halaman login. Jika sudah login, sistem mengambil data profil dari database dan menampilkannya, mencakup nama, email, nomor telepon, tanggal lahir, jenis kelamin, dan foto profil.

---

## 25. Activity Diagram: Mengedit Profil

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Edit Profil]
    A --> B[Sistem: Mengirimkan Permintaan Data Profil]
    B --> C[Database: Mengirimkan Data Profil Saat Ini]
    C --> D[Sistem: Menampilkan Form Edit dengan Data Saat Ini]
    D --> E[Customer: Mengubah Data yang Diinginkan]
    E --> F{Sistem: Memvalidasi Data Form}
    F -->|Tidak Valid| G[Sistem: Menampilkan Pesan Error Validasi]
    G --> E
    F -->|Valid| H[Sistem: Mengirimkan Permintaan Perbarui Profil]
    H --> I[Database: Memperbarui Data Profil Customer]
    I --> J[Sistem: Menampilkan Notifikasi Profil Berhasil Diperbarui]
    J --> End([Selesai])
```

Gambar 3.28 menjelaskan alur proses customer dalam mengedit data profil akun. Proses dimulai saat customer membuka halaman edit profil. Sistem mengambil data profil saat ini dari database dan menampilkannya dalam formulir edit. Customer mengubah data yang diinginkan, kemudian sistem memvalidasi data tersebut. Apabila tidak valid, sistem menampilkan pesan error validasi. Jika valid, database memperbarui data profil customer dan sistem menampilkan notifikasi profil berhasil diperbarui.

---

## 26. Activity Diagram: Mengganti Password

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Ganti Password]
    A --> B[Customer: Memasukkan Password Lama]
    B --> C[Customer: Memasukkan Password Baru dan Konfirmasi]
    C --> D{Sistem: Memvalidasi Input Password}
    D -->|Tidak Valid| E[Sistem: Menampilkan Pesan Error Validasi]
    E --> C
    D -->|Valid| F[Sistem: Mengirimkan Permintaan Ganti Password]
    F --> G{Sistem: Memverifikasi Password Lama}
    G -->|Tidak Cocok| H[Sistem: Menampilkan Pesan Password Lama Salah]
    H --> B
    G -->|Cocok| I[Database: Memperbarui Password Customer]
    I --> J[Sistem: Menampilkan Notifikasi Password Berhasil Diubah]
    J --> End([Selesai])
```

Gambar 3.29 menjelaskan alur proses customer dalam mengganti password akun. Proses dimulai saat customer membuka halaman ganti password dan memasukkan password lama beserta password baru dan konfirmasinya. Sistem memvalidasi input yang dimasukkan. Apabila tidak valid, sistem menampilkan pesan error validasi. Jika valid, sistem memverifikasi kesesuaian password lama. Apabila tidak cocok, sistem menampilkan pesan password lama salah. Jika cocok, database memperbarui password customer dan sistem menampilkan notifikasi password berhasil diubah.

---

## ALAMAT PENGIRIMAN - CUSTOMER

---

## 27. Activity Diagram: Melihat Daftar Alamat Pengiriman

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Profil - Bagian Alamat]
    A --> B[Sistem: Mengirimkan Permintaan Data Alamat]
    B --> C[Database: Mengirimkan Data Alamat Customer]
    C --> D{Sistem: Menemukan Alamat?}
    D -->|Tidak| E[Sistem: Menampilkan Pesan Belum Ada Alamat Tersimpan]
    D -->|Ya| F[Sistem: Menampilkan Daftar Alamat\nLabel, Nama Penerima, Telepon, Alamat Lengkap, Status Default]
    E --> End([Selesai])
    F --> End
```

Gambar 3.30 menjelaskan alur proses customer dalam melihat daftar alamat pengiriman yang tersimpan. Proses dimulai saat customer membuka halaman profil pada bagian alamat. Sistem mengambil data alamat milik customer dari database. Apabila tidak ditemukan alamat tersimpan, sistem menampilkan pesan belum ada alamat. Jika ada, sistem menampilkan daftar alamat yang mencakup label, nama penerima, nomor telepon, alamat lengkap, dan status alamat default.

---

## 28. Activity Diagram: Mengelola Alamat Pengiriman

```mermaid
 
```

Gambar 3.31 menggambarkan alur proses customer dalam mengelola alamat pengiriman. Customer dapat memilih tiga aksi yang tersedia. Untuk menambah alamat baru, customer mengklik tombol tambah alamat dan mengisi formulir yang mencakup label, nama penerima, nomor telepon, alamat lengkap, serta koordinat lokasi yang dapat diperoleh melalui GPS browser atau dengan menempelkan tautan Google Maps. Sistem memvalidasi data yang dimasukkan. Jika valid, database menyimpan data alamat baru. Untuk mengedit, customer memilih alamat yang akan diubah, sistem menampilkan formulir dengan data saat ini, kemudian database memperbarui data setelah validasi berhasil. Untuk menghapus, customer memilih alamat yang akan dihapus dan mengkonfirmasi penghapusan, kemudian database menghapus data alamat tersebut.

---

## ULASAN PRODUK

---

## 29. Activity Diagram: Memberi Rating dan Review Produk (REVISI)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Detail Pesanan Berstatus Selesai]
    A --> B[Customer: Memilih Produk yang Akan Diulas]
    B --> C[Customer: Memilih Rating Bintang 1-5]
    C --> D[Customer: Menulis Komentar]
    D --> E{Customer: Tampilkan sebagai Publik?}
    E -->|Ya| F[Sistem: Tampilkan Nama dan Foto Profil pada Ulasan]
    E -->|Tidak / Anonim| G[Sistem: Menyamarkan Identitas Customer]
    F --> H[Customer: Mengirim Ulasan]
    G --> H
    H --> I[Database: Menyimpan Ulasan dan Menandai Item Sudah Diulas]
    I --> J[Sistem: Menghitung Ulang Rata-rata Rating Produk]
    J --> K{Sistem: Cek Kelayakan Poin\nRating Terisi DAN Komentar Minimal 10 Karakter\nDAN Item Belum Pernah Dapat Poin?}
    K -->|Berhak| L[Database: Menambah Poin 1% dari Nilai Item\ndan Mencatat Riwayat Poin]
    K -->|Tidak Berhak| M[Sistem: Tidak Memberikan Poin]
    L --> N[Sistem: Menampilkan Notifikasi Berhasil + Poin Diperoleh]
    M --> N
    N --> End([Selesai])
```

Gambar 3.32 menjelaskan alur proses customer dalam memberikan rating dan ulasan produk. Customer membuka detail pesanan berstatus **Selesai**, memilih produk, memberi rating bintang 1–5, dan menulis komentar. **(Revisi)** Customer dapat memilih apakah ulasan ditampilkan **secara publik** (menampilkan nama dan foto profil) atau **anonim** (identitas disamarkan). Setelah ulasan disimpan dan rata-rata rating produk dihitung ulang, sistem memeriksa **kelayakan Poin Loyalty**: customer memperoleh poin sebesar **1% dari nilai item** apabila rating diisi, komentar **minimal 10 karakter**, dan item belum pernah menghasilkan poin (poin diberikan sekali per item). Ulasan dapat diedit maksimal satu kali. *(Revisi dari versi seminar: penambahan opsi publik/anonim dan perolehan Poin Loyalty.)*

---

## MANAJEMEN PRODUK - ADMIN

---

## 30. Activity Diagram: Melihat Daftar Produk (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Produk]
    A --> B[Sistem: Mengirimkan Permintaan Data Produk]
    B --> C[Database: Mengirimkan Data Seluruh Produk]
    C --> D[Sistem: Menampilkan Daftar Produk dengan Pagination]
    D --> E{Admin: Ingin Mencari atau Memfilter?}
    E -->|Ya| F[Admin: Memasukkan Kata Kunci atau Memilih Filter]
    F --> G[Sistem: Menerapkan Filter Pencarian]
    G --> H[Database: Mengirimkan Data Produk Sesuai Filter]
    H --> I{Sistem: Menemukan Produk?}
    I -->|Ya| J[Sistem: Menampilkan Hasil Pencarian]
    I -->|Tidak| K[Sistem: Menampilkan Pesan Produk Tidak Ditemukan]
    E -->|Tidak| End([Selesai])
    J --> End
    K --> End
```

Gambar 3.33 menjelaskan alur proses admin dalam melihat daftar produk pada halaman manajemen produk. Proses dimulai saat admin membuka halaman manajemen produk. Sistem mengambil data seluruh produk dari database dan menampilkannya dengan pagination. Apabila admin ingin mencari atau memfilter produk, admin memasukkan kata kunci atau memilih filter yang tersedia. Sistem menerapkan filter tersebut dan mengambil data yang sesuai dari database. Jika ditemukan, sistem menampilkan hasil pencarian. Jika tidak ditemukan, sistem menampilkan pesan produk tidak ditemukan.

---

## 31. Activity Diagram: Menambahkan Produk (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Mengklik Tombol Tambah Produk]
    A --> B[Sistem: Menampilkan Form Tambah Produk]
    B --> C[Admin: Mengisi Data Produk\nNama, Deskripsi, Harga, Stok, Kategori, Brand, Satuan, Berat]
    C --> D[Admin: Mengunggah Foto Produk]
    D --> E{Sistem: Memvalidasi Data Produk}
    E -->|Tidak Valid| F[Sistem: Menampilkan Pesan Error Validasi]
    F --> C
    E -->|Valid| G[Sistem: Mengunggah Foto ke Cloudinary]
    G --> H[Sistem: Mengirimkan Permintaan Simpan Produk]
    H --> I[Database: Menyimpan Data Produk Baru]
    I --> J[Sistem: Menampilkan Notifikasi Produk Berhasil Ditambahkan]
    J --> End([Selesai])
```

Gambar 3.34 menjelaskan alur proses admin dalam menambahkan produk baru. Proses dimulai saat admin mengklik tombol tambah produk. Sistem menampilkan formulir yang harus diisi dengan nama, deskripsi, harga, stok, kategori, brand, satuan, dan berat produk. Admin juga mengunggah foto produk. Sistem memvalidasi data yang dimasukkan. Apabila tidak valid, sistem menampilkan pesan error. Jika valid, sistem mengunggah foto ke Cloudinary kemudian menyimpan data produk baru ke database. Proses selesai dengan sistem menampilkan notifikasi produk berhasil ditambahkan.

---

## 32. Activity Diagram: Mengedit Produk (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Memilih Produk yang Akan Diedit]
    A --> B[Sistem: Mengirimkan Permintaan Data Produk]
    B --> C[Database: Mengirimkan Data Produk]
    C --> D[Sistem: Menampilkan Form Edit dengan Data Saat Ini]
    D --> E[Admin: Mengubah Data Produk]
    E --> F{Sistem: Memvalidasi Data Produk}
    F -->|Tidak Valid| G[Sistem: Menampilkan Pesan Error Validasi]
    G --> E
    F -->|Valid| H[Sistem: Mengirimkan Permintaan Perbarui Produk]
    H --> I[Database: Memperbarui Data Produk]
    I --> J[Sistem: Menampilkan Notifikasi Produk Berhasil Diperbarui]
    J --> End([Selesai])
```

Gambar 3.35 menjelaskan alur proses admin dalam mengedit data produk yang sudah ada. Proses dimulai saat admin memilih produk yang akan diedit. Sistem mengambil data produk dari database dan menampilkannya dalam formulir edit. Admin mengubah data yang diperlukan, kemudian sistem memvalidasi perubahan tersebut. Apabila tidak valid, sistem menampilkan pesan error. Jika valid, database memperbarui data produk dan sistem menampilkan notifikasi produk berhasil diperbarui.

---

## 33. Activity Diagram: Menghapus Produk (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Memilih Produk yang Akan Dihapus]
    A --> B[Admin: Mengklik Tombol Hapus Produk]
    B --> C{Admin: Mengkonfirmasi Penghapusan?}
    C -->|Tidak| D[Sistem: Membatalkan Penghapusan]
    D --> End2([Selesai])
    C -->|Ya| E[Sistem: Mengirimkan Permintaan Hapus Produk]
    E --> F[Database: Menghapus Data Produk]
    F --> G[Sistem: Menampilkan Notifikasi Produk Berhasil Dihapus]
    G --> End([Selesai])
```

Gambar 3.36 menggambarkan alur proses admin dalam menghapus produk dari sistem. Proses dimulai saat admin memilih produk yang akan dihapus dan mengklik tombol hapus. Sistem meminta konfirmasi penghapusan. Apabila admin membatalkan, sistem membatalkan aksi tersebut. Jika admin mengkonfirmasi, database menghapus data produk dan sistem menampilkan notifikasi produk berhasil dihapus.

---

## MANAJEMEN KATEGORI - ADMIN

---

## 34. Activity Diagram: Mengelola Kategori

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Kategori]
    A --> B[Sistem: Mengirimkan Permintaan Data Kategori]
    B --> C[Database: Mengirimkan Data Seluruh Kategori]
    C --> D[Sistem: Menampilkan Daftar Kategori dengan Pagination]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Nama dan Deskripsi Kategori]
    F --> G{Sistem: Memvalidasi Data}
    G -->|Tidak Valid| H[Sistem: Menampilkan Pesan Error Validasi]
    H --> F
    G -->|Valid| I{Database: Memeriksa Nama Kategori Sudah Ada?}
    I -->|Ya| J[Sistem: Menampilkan Pesan Nama Sudah Digunakan]
    J --> F
    I -->|Tidak| K[Database: Menyimpan Data Kategori Baru]
    K --> L[Sistem: Menampilkan Notifikasi Berhasil]
    L --> End([Selesai])

    E -->|Edit| M[Admin: Memilih Kategori dan Mengubah Data]
    M --> N{Sistem: Memvalidasi Data}
    N -->|Tidak Valid| O[Sistem: Menampilkan Pesan Error Validasi]
    O --> M
    N -->|Valid| P[Database: Memperbarui Data Kategori]
    P --> L

    E -->|Hapus| Q[Admin: Memilih Kategori yang Akan Dihapus]
    Q --> R{Admin: Mengkonfirmasi Penghapusan?}
    R -->|Tidak| S[Sistem: Membatalkan Penghapusan]
    S --> End2([Selesai])
    R -->|Ya| T{Database: Memeriksa Kategori Digunakan oleh Produk?}
    T -->|Ya| U[Sistem: Menampilkan Pesan Kategori Tidak Dapat Dihapus]
    U --> End3([Selesai])
    T -->|Tidak| V[Database: Menghapus Data Kategori]
    V --> L
```

Gambar 3.37 menjelaskan alur proses admin dalam mengelola kategori produk. Proses dimulai saat admin membuka halaman manajemen kategori. Sistem mengambil data seluruh kategori dari database dan menampilkannya. Admin dapat memilih tiga aksi. Untuk menambah kategori, admin mengisi nama dan deskripsi, sistem memvalidasi data dan memeriksa apakah nama kategori sudah digunakan. Jika belum, database menyimpan kategori baru. Untuk mengedit, admin memilih kategori, mengubah data, dan database memperbarui setelah validasi berhasil. Untuk menghapus, admin memilih kategori dan mengkonfirmasi penghapusan. Sistem memeriksa apakah kategori masih digunakan oleh produk. Jika masih digunakan, sistem menampilkan pesan kategori tidak dapat dihapus. Jika tidak digunakan, database menghapus data kategori tersebut.

---

## MANAJEMEN BRAND - ADMIN

---

## 35. Activity Diagram: Mengelola Brand

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Brand]
    A --> B[Sistem: Mengirimkan Permintaan Data Brand]
    B --> C[Database: Mengirimkan Data Seluruh Brand]
    C --> D[Sistem: Menampilkan Daftar Brand dengan Pagination]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Nama, Deskripsi, dan Logo Brand]
    F --> G{Sistem: Memvalidasi Data}
    G -->|Tidak Valid| H[Sistem: Menampilkan Pesan Error Validasi]
    H --> F
    G -->|Valid| I{Database: Memeriksa Nama Brand Sudah Ada?}
    I -->|Ya| J[Sistem: Menampilkan Pesan Nama Sudah Digunakan]
    J --> F
    I -->|Tidak| K[Sistem: Mengunggah Logo ke Cloudinary]
    K --> L[Database: Menyimpan Data Brand Baru]
    L --> M[Sistem: Menampilkan Notifikasi Berhasil]
    M --> End([Selesai])

    E -->|Edit| N[Admin: Memilih Brand dan Mengubah Data]
    N --> O{Sistem: Memvalidasi Data}
    O -->|Tidak Valid| P[Sistem: Menampilkan Pesan Error Validasi]
    P --> N
    O -->|Valid| Q[Database: Memperbarui Data Brand]
    Q --> M

    E -->|Hapus| R[Admin: Memilih Brand yang Akan Dihapus]
    R --> S{Admin: Mengkonfirmasi Penghapusan?}
    S -->|Tidak| T[Sistem: Membatalkan Penghapusan]
    T --> End2([Selesai])
    S -->|Ya| U{Database: Memeriksa Brand Digunakan oleh Produk?}
    U -->|Ya| V[Sistem: Menampilkan Pesan Brand Tidak Dapat Dihapus]
    V --> End3([Selesai])
    U -->|Tidak| W[Database: Menghapus Data Brand]
    W --> M
```

Gambar 3.38 menjelaskan alur proses admin dalam mengelola brand produk. Proses dimulai saat admin membuka halaman manajemen brand. Sistem mengambil data seluruh brand dari database dan menampilkannya. Admin dapat memilih tiga aksi. Untuk menambah brand, admin mengisi nama, deskripsi, dan mengunggah logo. Sistem memvalidasi data dan memeriksa duplikasi nama. Jika nama belum digunakan, sistem mengunggah logo ke Cloudinary dan database menyimpan data brand baru. Untuk mengedit, admin mengubah data brand dan database memperbarui setelah validasi. Untuk menghapus, sistem memeriksa apakah brand masih digunakan oleh produk. Jika masih digunakan, penghapusan tidak dapat dilakukan. Jika tidak digunakan, database menghapus data brand tersebut.

---

## MANAJEMEN PESANAN - ADMIN

---

## 36. Activity Diagram: Melihat Daftar Pesanan (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Pesanan]
    A --> B[Sistem: Mengirimkan Permintaan Data Pesanan]
    B --> C[Database: Mengirimkan Data Seluruh Pesanan]
    C --> D[Sistem: Menampilkan Daftar Pesanan dengan Pagination]
    D --> E{Admin: Ingin Memfilter Status Pesanan?}
    E -->|Ya| F[Admin: Memilih Filter Status Pesanan]
    F --> G[Sistem: Menerapkan Filter]
    G --> H[Database: Mengirimkan Data Pesanan Sesuai Filter]
    H --> I[Sistem: Menampilkan Pesanan Sesuai Filter]
    I --> End([Selesai])
    E -->|Tidak| End
```

Gambar 3.39 menjelaskan alur proses admin dalam melihat daftar seluruh pesanan. Proses dimulai saat admin membuka halaman manajemen pesanan. Sistem mengambil data seluruh pesanan dari database dan menampilkannya dengan pagination. Apabila admin ingin memfilter berdasarkan status tertentu, admin memilih filter yang diinginkan dan sistem menampilkan pesanan sesuai filter tersebut.

---

## 37. Activity Diagram: Melihat Detail Pesanan (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Memilih Salah Satu Pesanan]
    A --> B[Sistem: Mengirimkan Permintaan Detail Pesanan]
    B --> C[Database: Mengirimkan Data Detail Pesanan]
    C --> D[Sistem: Menampilkan Detail Pesanan\nData Customer, Item, Harga, Metode Pembayaran, Status, Riwayat]
    D --> E{Sistem: Memeriksa Bukti Pembayaran?}
    E -->|Ada| F[Sistem: Menampilkan Foto Bukti Pembayaran]
    E -->|Tidak Ada| G[Sistem: Menampilkan Informasi Belum Ada Bukti Pembayaran]
    F --> End([Selesai])
    G --> End
```

Gambar 3.40 menjelaskan alur proses admin dalam melihat detail sebuah pesanan. Proses dimulai saat admin memilih salah satu pesanan dari daftar. Sistem mengambil data detail pesanan dari database dan menampilkannya, mencakup data customer, item pesanan, harga, metode pembayaran, status, dan riwayat perubahan status. Sistem juga memeriksa keberadaan bukti pembayaran. Jika ada, sistem menampilkan foto bukti tersebut. Jika belum ada, sistem menampilkan informasi bahwa bukti pembayaran belum tersedia.

---

## 38. Activity Diagram: Membatalkan Pesanan (Admin)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Detail Pesanan]
    A --> B[Admin: Mengklik Tombol Batalkan Pesanan]
    B --> C{Admin: Mengkonfirmasi Pembatalan?}
    C -->|Tidak| D[Sistem: Membatalkan Aksi]
    D --> End2([Selesai])
    C -->|Ya| E[Sistem: Mengirimkan Permintaan Pembatalan]
    E --> F[Database: Memperbarui Status Pesanan Menjadi CANCELLED]
    F --> G[Database: Mengembalikan Stok Produk]
    G --> H[Database: Menyimpan Riwayat Perubahan Status]
    H --> I[Sistem: Menampilkan Notifikasi Pesanan Berhasil Dibatalkan]
    I --> End([Selesai])
```

Gambar 3.41 menggambarkan alur proses admin dalam membatalkan pesanan. Proses dimulai saat admin membuka detail pesanan dan mengklik tombol batalkan pesanan. Sistem meminta konfirmasi pembatalan. Apabila admin membatalkan aksi, sistem kembali ke tampilan sebelumnya. Jika mengkonfirmasi, database memperbarui status pesanan menjadi CANCELLED, mengembalikan stok produk, menyimpan riwayat perubahan status, dan sistem menampilkan notifikasi pesanan berhasil dibatalkan.

---

## MANAJEMEN PENGGUNA - ADMIN

---

## 39. Activity Diagram: Melihat Daftar Pengguna

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Pengguna]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengguna]
    B --> C[Database: Mengirimkan Data Seluruh Pengguna]
    C --> D[Sistem: Menampilkan Daftar Pengguna\nNama, Email, Status, Tanggal Daftar]
    D --> E{Admin: Ingin Mencari Pengguna?}
    E -->|Ya| F[Admin: Memasukkan Kata Kunci Pencarian]
    F --> G[Sistem: Menerapkan Filter Pencarian]
    G --> H[Database: Mengirimkan Data Pengguna Sesuai Filter]
    H --> I[Sistem: Menampilkan Hasil Pencarian]
    I --> End([Selesai])
    E -->|Tidak| End
```

Gambar 3.42 menjelaskan alur proses admin dalam melihat daftar pengguna terdaftar. Proses dimulai saat admin membuka halaman manajemen pengguna. Sistem mengambil data seluruh pengguna dari database dan menampilkannya, mencakup nama, email, status akun, dan tanggal pendaftaran. Apabila admin ingin mencari pengguna tertentu, admin memasukkan kata kunci pencarian dan sistem menampilkan hasil yang sesuai.

---

## 40. Activity Diagram: Melihat Detail Pengguna

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Memilih Salah Satu Pengguna]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengguna]
    B --> C[Database: Mengirimkan Data Lengkap Pengguna]
    C --> D[Sistem: Menampilkan Detail Pengguna\nNama, Email, Telepon, Alamat, Status Akun, Tanggal Daftar]
    D --> End([Selesai])
```

Gambar 3.43 menjelaskan alur proses admin dalam melihat detail informasi pengguna. Proses dimulai saat admin memilih salah satu pengguna dari daftar. Sistem mengambil data lengkap pengguna dari database dan menampilkannya, mencakup nama, email, nomor telepon, alamat, status akun, dan tanggal pendaftaran.

---

## 41. Activity Diagram: Mengaktifkan atau Menonaktifkan Pengguna

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Detail Pengguna]
    A --> B{Sistem: Memeriksa Status Akun Saat Ini?}
    B -->|Aktif| C[Admin: Mengklik Tombol Nonaktifkan Akun]
    C --> D{Admin: Mengkonfirmasi Penonaktifan?}
    D -->|Tidak| E[Sistem: Membatalkan Aksi]
    E --> End2([Selesai])
    D -->|Ya| F[Sistem: Mengirimkan Permintaan Nonaktifkan Akun]
    F --> G[Database: Memperbarui isActive Menjadi False]
    G --> H[Sistem: Menampilkan Notifikasi Akun Berhasil Dinonaktifkan]
    H --> End([Selesai])
    B -->|Nonaktif| I[Admin: Mengklik Tombol Aktifkan Akun]
    I --> J{Admin: Mengkonfirmasi Pengaktifan?}
    J -->|Tidak| E
    J -->|Ya| K[Sistem: Mengirimkan Permintaan Aktifkan Akun]
    K --> L[Database: Memperbarui isActive Menjadi True]
    L --> M[Sistem: Menampilkan Notifikasi Akun Berhasil Diaktifkan]
    M --> End
```

Gambar 3.44 menggambarkan alur proses admin dalam mengaktifkan atau menonaktifkan akun pengguna. Proses dimulai saat admin membuka detail pengguna. Sistem memeriksa status akun saat ini. Apabila akun aktif, admin mengklik tombol nonaktifkan dan mengkonfirmasi aksi tersebut. Jika dikonfirmasi, database memperbarui isActive menjadi false dan sistem menampilkan notifikasi akun berhasil dinonaktifkan. Apabila akun tidak aktif, admin mengklik tombol aktifkan dan mengkonfirmasi. Jika dikonfirmasi, database memperbarui isActive menjadi true dan sistem menampilkan notifikasi akun berhasil diaktifkan.

---

## PENGATURAN TOKO - ADMIN

---

## 42. Activity Diagram: Melihat Pengaturan Toko

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Pengaturan Toko]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengaturan]
    B --> C[Database: Mengirimkan Data Pengaturan Toko]
    C --> D[Sistem: Menampilkan Pengaturan Toko\nNama Toko, Alamat, Koordinat, Radius Pengiriman,\nMinimum Pembelian Delivery, Diskon Pembelian Pertama]
    D --> End([Selesai])
```

Gambar 3.45 menjelaskan alur proses admin dalam melihat pengaturan toko. Proses dimulai saat admin membuka halaman pengaturan toko. Sistem mengambil data pengaturan dari database dan menampilkannya, mencakup nama toko, alamat, koordinat lokasi toko, radius pengiriman maksimal, minimum pembelian untuk delivery, dan persentase diskon pembelian pertama.

---

## 43. Activity Diagram: Mengedit Pengaturan Toko

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Pengaturan Toko]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengaturan]
    B --> C[Database: Mengirimkan Data Pengaturan Saat Ini]
    C --> D[Sistem: Menampilkan Form Edit Pengaturan]
    D --> E[Admin: Mengubah Data Pengaturan Toko\nNama, Alamat, Koordinat, Radius,\nMinimum Pembelian, Diskon Pembelian Pertama]
    E --> F{Sistem: Memvalidasi Data}
    F -->|Tidak Valid| G[Sistem: Menampilkan Pesan Error Validasi]
    G --> E
    F -->|Valid| H[Sistem: Mengirimkan Permintaan Perbarui Pengaturan]
    H --> I[Database: Memperbarui Data Pengaturan Toko]
    I --> J[Sistem: Menampilkan Notifikasi Pengaturan Berhasil Diperbarui]
    J --> End([Selesai])
```

Gambar 3.46 menjelaskan alur proses admin dalam mengedit pengaturan toko. Proses dimulai saat admin membuka halaman pengaturan toko. Sistem mengambil data pengaturan saat ini dari database dan menampilkannya dalam formulir edit. Admin mengubah data yang diperlukan seperti nama toko, alamat, koordinat, radius pengiriman, minimum pembelian, dan diskon pembelian pertama. Sistem memvalidasi perubahan tersebut. Apabila tidak valid, sistem menampilkan pesan error. Jika valid, database memperbarui pengaturan toko dan sistem menampilkan notifikasi pengaturan berhasil diperbarui.

---

## MANAJEMEN REKENING BANK - ADMIN

---

## 44. Activity Diagram: Mengelola Rekening Bank

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Rekening Bank]
    A --> B[Sistem: Mengirimkan Permintaan Data Rekening]
    B --> C[Database: Mengirimkan Data Seluruh Rekening Bank]
    C --> D[Sistem: Menampilkan Daftar Rekening Bank\nNama Bank, Nomor Rekening, Pemilik, Status]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Data Rekening\nNama Bank, Nomor Rekening, Nama Pemilik]
    F --> G{Admin: Menambahkan QRIS?}
    G -->|Ya| H[Admin: Mengunggah Gambar QRIS]
    H --> I{Sistem: Memvalidasi Data}
    G -->|Tidak| I
    I -->|Tidak Valid| J[Sistem: Menampilkan Pesan Error Validasi]
    J --> F
    I -->|Valid| K[Database: Menyimpan Data Rekening Bank Baru]
    K --> L[Sistem: Menampilkan Notifikasi Berhasil]
    L --> End([Selesai])

    E -->|Edit| M[Admin: Memilih Rekening dan Mengubah Data]
    M --> N{Sistem: Memvalidasi Data}
    N -->|Tidak Valid| O[Sistem: Menampilkan Pesan Error Validasi]
    O --> M
    N -->|Valid| P[Database: Memperbarui Data Rekening Bank]
    P --> L

    E -->|Hapus| Q[Admin: Memilih Rekening yang Akan Dihapus]
    Q --> R{Admin: Mengkonfirmasi Penghapusan?}
    R -->|Tidak| S[Sistem: Membatalkan Penghapusan]
    S --> End2([Selesai])
    R -->|Ya| T[Database: Menghapus Data Rekening Bank]
    T --> L
```

Gambar 3.47 menjelaskan alur proses admin dalam mengelola data rekening bank untuk pembayaran. Proses dimulai saat admin membuka halaman manajemen rekening bank. Sistem mengambil data seluruh rekening dari database dan menampilkannya. Admin dapat memilih tiga aksi. Untuk menambah rekening, admin mengisi nama bank, nomor rekening, dan nama pemilik. Admin juga dapat menambahkan gambar QRIS jika diperlukan. Setelah validasi berhasil, database menyimpan data rekening baru. Untuk mengedit, admin mengubah data rekening yang dipilih dan database memperbarui setelah validasi. Untuk menghapus, admin memilih rekening dan mengkonfirmasi penghapusan, kemudian database menghapus data rekening tersebut.

---

## MANAJEMEN PENGUMUMAN - ADMIN

---

## 45. Activity Diagram: Mengelola Pengumuman

```mermaid
 
```

Gambar 3.48 menjelaskan alur proses admin dalam mengelola pengumuman pada sistem. Proses dimulai saat admin membuka halaman manajemen pengumuman. Sistem mengambil data seluruh pengumuman dari database dan menampilkannya beserta judul, status, tanggal mulai, dan tanggal berakhir. Admin dapat memilih tiga aksi. Untuk menambah pengumuman, admin mengisi judul, isi, tanggal mulai, dan tanggal berakhir. Setelah validasi berhasil, database menyimpan pengumuman baru. Untuk mengedit, admin mengubah data pengumuman yang dipilih dan database memperbarui setelah validasi. Untuk menghapus, admin mengkonfirmasi penghapusan dan database menghapus data pengumuman tersebut.

---

## MANAJEMEN PENGELUARAN - ADMIN

---

## 46. Activity Diagram: Mengelola Pengeluaran

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Pengeluaran]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengeluaran]  
    G -->|Valid| I[Sistem: Menghitung Total Harga]
    I --> J[Database: Menyimpan Data Pengeluaran Baru]
    J --> K[Sistem: Menampilkan Notifikasi Berhasil]
    K --> End([Selesai])

    E -->|Edit| L[Admin: Memilih Pengeluaran dan Mengubah Data]
    L --> M{Sistem: Memvalidasi Data}
    M -->|Tidak Valid| N[Sistem: Menampilkan Pesan Error Validasi]
    N --> L
    M -->|Valid| O[Database: Memperbarui Data Pengeluaran]
    O --> K

    E -->|Hapus| P[Admin: Memilih Pengeluaran yang Akan Dihapus]
    P --> Q{Admin: Mengkonfirmasi Penghapusan?}
    Q -->|Tidak| R[Sistem: Membatalkan Penghapusan]
    R --> End2([Selesai])
    Q -->|Ya| S[Database: Menghapus Data Pengeluaran]
    S --> K
```

Gambar 3.49 menjelaskan alur proses admin dalam mengelola data pengeluaran operasional toko. Proses dimulai saat admin membuka halaman manajemen pengeluaran. Sistem mengambil data seluruh pengeluaran dari database dan menampilkannya, mencakup nama, jumlah, harga satuan, total, dan tanggal transaksi. Admin dapat memilih tiga aksi. Untuk menambah pengeluaran, admin mengisi nama, jumlah, harga satuan, tanggal transaksi, dan catatan. Sistem menghitung total harga secara otomatis sebelum menyimpan ke database. Untuk mengedit, admin mengubah data yang dipilih dan database memperbarui setelah validasi. Untuk menghapus, admin mengkonfirmasi penghapusan dan database menghapus data pengeluaran tersebut.

---

## MANAJEMEN DISTRIBUTOR - ADMIN

---

## 47. Activity Diagram: Mengelola Pembayaran Distributor

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Distributor]
    A --> B[Sistem: Mengirimkan Permintaan Data Distributor]
    B --> C[Database: Mengirimkan Data Seluruh Pembayaran Distributor]
    C --> D[Sistem: Menampilkan Daftar Pembayaran Distributor\nNama, Tanggal, Jumlah, Catatan]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Data Pembayaran\nNama Distributor, Tanggal Transaksi, Jumlah Pembayaran, Catatan]
    F --> G{Sistem: Memvalidasi Data}
    G -->|Tidak Valid| H[Sistem: Menampilkan Pesan Error Validasi]
    H --> F
    G -->|Valid| I[Database: Menyimpan Data Pembayaran Distributor Baru]
    I --> J[Sistem: Menampilkan Notifikasi Berhasil]
    J --> End([Selesai])

    E -->|Edit| K[Admin: Memilih Pembayaran dan Mengubah Data]
    K --> L{Sistem: Memvalidasi Data}
    L -->|Tidak Valid| M[Sistem: Menampilkan Pesan Error Validasi]
    M --> K
    L -->|Valid| N[Database: Memperbarui Data Pembayaran Distributor]
    N --> J

    E -->|Hapus| O[Admin: Memilih Pembayaran yang Akan Dihapus]
    O --> P{Admin: Mengkonfirmasi Penghapusan?}
    P -->|Tidak| Q[Sistem: Membatalkan Penghapusan]
    Q --> End2([Selesai])
    P -->|Ya| R[Database: Menghapus Data Pembayaran Distributor]
    R --> J
```

Gambar 3.50 menjelaskan alur proses admin dalam mengelola data pembayaran kepada distributor. Proses dimulai saat admin membuka halaman manajemen distributor. Sistem mengambil data seluruh pembayaran distributor dari database dan menampilkannya, mencakup nama distributor, tanggal transaksi, jumlah pembayaran, dan catatan. Admin dapat memilih tiga aksi. Untuk menambah pembayaran, admin mengisi nama distributor, tanggal transaksi, jumlah, dan catatan. Setelah validasi berhasil, database menyimpan data pembayaran baru. Untuk mengedit, admin mengubah data yang dipilih dan database memperbarui setelah validasi. Untuk menghapus, admin mengkonfirmasi penghapusan dan database menghapus data pembayaran distributor tersebut.

---

## LAPORAN DAN STATISTIK - ADMIN

---

## 48. Activity Diagram: Melihat Dashboard Statistik

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Dashboard]
    A --> B[Sistem: Mengirimkan Permintaan Data Statistik]
    B --> C[Database: Menghitung dan Mengirimkan Data Statistik\nTotal Pendapatan, Jumlah Pesanan, Jumlah Pelanggan, Pembayaran Pending]
    C --> D[Sistem: Menampilkan Ringkasan Statistik Dashboard]
    D --> E{Admin: Ingin Melihat Detail Statistik?}
    E -->|Penjualan Bulanan| F[Sistem: Mengirimkan Permintaan Data Penjualan Bulanan]
    F --> G[Database: Mengirimkan Data Penjualan Per Bulan]
    G --> H[Sistem: Menampilkan Grafik Penjualan Bulanan]
    H --> End([Selesai])
    E -->|Produk Terlaris| I[Sistem: Mengirimkan Permintaan Data Produk Terlaris]
    I --> J[Database: Mengirimkan Data Produk Terlaris]
    J --> K[Sistem: Menampilkan Daftar Produk Terlaris]
    K --> End
    E -->|Kategori Terlaris| L[Sistem: Mengirimkan Permintaan Data Kategori Terlaris]
    L --> M[Database: Mengirimkan Data Kategori Terlaris]
    M --> N[Sistem: Menampilkan Daftar Kategori Terlaris]
    N --> End
    E -->|Metode Pembayaran| O[Sistem: Mengirimkan Permintaan Statistik Pembayaran]
    O --> P[Database: Mengirimkan Data Distribusi Metode Pembayaran]
    P --> Q[Sistem: Menampilkan Grafik Metode Pembayaran]
    Q --> End
    E -->|Tidak| End
```

Gambar 3.51 menjelaskan alur proses admin dalam melihat dashboard statistik penjualan. Proses dimulai saat admin membuka halaman dashboard. Sistem mengambil dan menghitung data statistik dari database, kemudian menampilkan ringkasan yang mencakup total pendapatan, jumlah pesanan, jumlah pelanggan, dan pembayaran pending. Admin dapat melihat detail statistik lebih lanjut berdasarkan pilihan yang tersedia. Jika memilih penjualan bulanan, sistem menampilkan grafik penjualan per bulan. Jika memilih produk terlaris, sistem menampilkan daftar produk dengan penjualan tertinggi. Jika memilih kategori terlaris, sistem menampilkan daftar kategori terpopuler. Jika memilih metode pembayaran, sistem menampilkan grafik distribusi metode pembayaran yang digunakan.

---

## MANAJEMEN MEDIA - ADMIN

---

## 49. Activity Diagram: Mengelola Banner

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Banner]
    A --> B[Sistem: Mengirimkan Permintaan Data Banner]
    B --> C[Database: Mengirimkan Data Seluruh Banner]
    C --> D{Sistem: Menemukan Banner?}
    D -->|Tidak| E[Sistem: Menampilkan Pesan Belum Ada Banner]
    D -->|Ya| F[Sistem: Menampilkan Daftar Banner\nNama, Deskripsi, Urutan, Tipe Media, Tanggal]
    E --> G{Admin: Memilih Aksi}
    F --> G

    G -->|Tambah| H[Admin: Mengklik Tombol Tambah Banner]
    H --> I[Sistem: Menampilkan Form Tambah Banner]
    I --> J[Admin: Mengisi Nama, Deskripsi, Urutan,\nTipe Link, Nilai Link, dan Unggah Gambar]
    J --> K{Sistem: Memvalidasi Input dan File}
    K -->|Tidak Valid| L[Sistem: Menampilkan Pesan Validasi]
    L --> J
    K -->|Valid| M[Sistem: Mengunggah Gambar ke Server]
    M --> N[Database: Menyimpan Data Banner Baru]
    N --> O[Sistem: Menampilkan Notifikasi Banner Berhasil Ditambahkan]
    O --> End([Selesai])

    G -->|Edit| P[Admin: Mengklik Tombol Edit pada Banner]
    P --> Q[Sistem: Menampilkan Form Edit dengan Data Banner Saat Ini]
    Q --> R[Admin: Mengubah Data Banner]
    R --> S[Database: Memperbarui Data Banner]
    S --> T[Sistem: Menampilkan Notifikasi Banner Berhasil Diperbarui]
    T --> End2([Selesai])

    G -->|Lihat Gambar| U[Admin: Mengklik Tombol Lihat Gambar]
    U --> V[Sistem: Menampilkan Gambar Banner]
    V --> End3([Selesai])
```

Gambar 3.52 menjelaskan alur proses admin dalam mengelola banner yang ditampilkan di halaman utama aplikasi customer. Proses dimulai saat admin membuka halaman manajemen banner. Sistem mengambil data seluruh banner dari database dan menampilkannya beserta nama, deskripsi, urutan tampil, tipe media, dan tanggal. Admin dapat memilih tiga aksi. Untuk menambah banner, admin mengklik tombol tambah dan mengisi formulir yang mencakup nama, deskripsi, urutan tampil, tipe link (produk, kategori, brand, pencarian, atau kustom), nilai link tujuan, serta mengunggah gambar banner. Setelah validasi berhasil, sistem mengunggah gambar ke server dan database menyimpan data banner baru. Untuk mengedit, admin mengklik tombol edit pada banner yang dipilih, sistem menampilkan formulir dengan data saat ini, dan database memperbarui data setelah perubahan disimpan. Untuk melihat gambar, admin mengklik tombol lihat gambar dan sistem menampilkan gambar banner dalam modal.

---

## MODUL TAMBAHAN — FITUR BARU (PASCA-SEMINAR)

> Diagram No. 50–55 adalah fitur yang ditambahkan setelah seminar. Agar penomoran Gambar lama tidak bergeser, diberi nomor sub **Gambar 3.52a–3.52f** dan ditempatkan di akhir bagian Activity Diagram.

---

## 50. Activity Diagram: Melihat Saldo dan Riwayat Poin (Customer) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Halaman Poin Saya]
    A --> B{Sistem: Sudah Login?}
    B -->|Tidak| C[Sistem: Mengarahkan ke Halaman Login]
    B -->|Ya| D[Database: Mengambil Saldo Poin Customer]
    D --> E[Database: Mengambil Riwayat Poin\nPerolehan dan Penukaran dengan Pagination]
    E --> F[Sistem: Menampilkan Saldo dan Daftar Riwayat Poin]
    F --> End([Selesai])
    C --> End
```

Gambar 3.52a menggambarkan alur proses customer dalam melihat saldo dan riwayat Poin Loyalty. Customer membuka halaman poin, sistem memeriksa status login, lalu mengambil saldo poin beserta riwayat transaksi poin (perolehan dari ulasan maupun penukaran saat checkout) dari database dengan pagination, kemudian menampilkannya. *(Fitur baru: modul Poin Loyalty.)*

---

## 51. Activity Diagram: Mengelola Wishlist (Customer) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> A{Customer: Memilih Aksi Wishlist}
    A -->|Tambah / Hapus dari Halaman Produk| B{Sistem: Sudah Login?}
    B -->|Tidak| C[Sistem: Mengarahkan ke Halaman Login]
    B -->|Ya| D{Database: Produk Sudah Ada di Wishlist?}
    D -->|Belum| E[Database: Menyimpan Produk ke Wishlist]
    D -->|Sudah| F[Database: Menghapus Produk dari Wishlist]
    A -->|Lihat Daftar Wishlist| G[Database: Mengambil Daftar Wishlist Customer]
    G --> H[Sistem: Menampilkan Produk yang Disimpan]
    E --> End([Selesai])
    F --> End
    H --> End
    C --> End
```

Gambar 3.52b menggambarkan alur proses customer dalam mengelola Wishlist. Customer dapat menandai atau melepas produk sebagai favorit (memerlukan login); apabila produk belum ada di wishlist maka disimpan, dan apabila sudah ada maka dihapus. Customer juga dapat membuka halaman daftar wishlist untuk melihat seluruh produk yang disimpan. *(Fitur baru: modul Wishlist.)*

---

## 52. Activity Diagram: Melaporkan Ulasan (Customer) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Menu 'Laporkan' pada Sebuah Ulasan]
    A --> B{Sistem: Sudah Login?}
    B -->|Tidak| C[Sistem: Mengarahkan ke Halaman Login]
    B -->|Ya| D[Customer: Memilih Alasan Laporan]
    D --> E{Alasan = 'Lainnya'?}
    E -->|Ya| F[Customer: Menulis Catatan Wajib]
    E -->|Tidak| G[Customer: Mengirim Laporan]
    F --> G
    G --> H{Sistem: Validasi dan Cek Duplikasi Laporan}
    H -->|Sudah Pernah Melapor| I[Sistem: Menampilkan Pesan Sudah Dilaporkan]
    H -->|Valid| J[Database: Menyimpan Laporan Ulasan]
    J --> K[Sistem: Menampilkan Notifikasi Laporan Terkirim]
    I --> End([Selesai])
    K --> End
    C --> End
```

Gambar 3.52c menggambarkan alur proses customer dalam melaporkan ulasan yang tidak pantas. Customer memilih alasan laporan (apabila memilih "Lainnya", catatan wajib diisi). Sistem memvalidasi dan memeriksa duplikasi agar satu customer tidak melaporkan ulasan yang sama berulang kali, lalu menyimpan laporan untuk ditinjau admin. *(Fitur baru: modul Laporan Ulasan.)*

---

## 53. Activity Diagram: Melihat Retur Pesanan (Customer) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Customer: Membuka Detail Pesanan]
    A --> B{Sistem: Status Pesanan Telah Diterima / Selesai?}
    B -->|Tidak| C[Sistem: Tidak Menampilkan Info Retur]
    B -->|Ya| D[Sistem: Menampilkan Informasi Cara Retur\n'Bawa barang rusak langsung ke toko']
    D --> E[Database: Mengambil Data Retur Pesanan]
    E --> F{Ada Catatan Retur?}
    F -->|Ya| G[Sistem: Menampilkan Daftar Retur\nJumlah, Alasan, Foto Bukti, Status Penggantian]
    F -->|Tidak| H[Sistem: Menampilkan 'Belum Ada Retur']
    G --> End([Selesai])
    H --> End
    C --> End
```

Gambar 3.52d menggambarkan alur proses customer dalam melihat retur pesanan. Pada pesanan yang sudah diterima/selesai, sistem menampilkan informasi cara retur (retur dilakukan langsung di toko) serta daftar catatan retur untuk pesanan tersebut bila ada — mencakup jumlah barang yang diretur, alasan, foto bukti, dan status penggantiannya. *(Fitur baru: modul Retur, sisi customer.)*

---

## 54. Activity Diagram: Mengelola Retur Barang (Admin) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> P1[Customer: Datang ke Toko Membawa Barang Rusak]
    P1 --> P2[Admin: Memeriksa Kondisi Fisik Barang]
    P2 --> A[Admin: Membuka Halaman Retur di CMS]
    A --> B{Admin: Memilih Aksi}
    B -->|Catat Retur Baru| C[Admin: Memilih Item Pesanan, Mengisi Jumlah, Alasan,\nResolusi Tukar Barang atau Uang Kembali, Unggah Foto]
    C --> D{Sistem: Memvalidasi Input}
    D -->|Tidak Valid| E[Sistem: Menampilkan Pesan Error]
    E --> C
    D -->|Valid| F[Sistem: Mengunggah Foto ke Cloudinary]
    F --> G[Database: Menyimpan Data Retur, Stok Belum Berubah]
    B -->|Ubah Data Retur| H[Database: Memperbarui Data Retur]
    B -->|Tandai Sudah Diganti| I[Database: Status Retur Menjadi 'Replaced'\ndan Mengembalikan Stok Produk]
    B -->|Lihat Laporan Retur| J[Sistem: Menampilkan Ringkasan dan Detail Retur per Periode]
    G --> End([Selesai])
    H --> End
    I --> End
    J --> End
```

Gambar 3.52e menggambarkan alur proses admin dalam mengelola retur pada CMS. Sesuai SOP toko, retur dilakukan langsung di toko: customer terlebih dahulu **datang ke toko membawa barang rusak** (langkah offline), lalu admin **memeriksa kondisi fisik barang**. Admin kemudian mencatat retur di CMS dengan memilih item pesanan terkait, mengisi jumlah, alasan, jenis resolusi (**Tukar Barang** atau **Uang Kembali**), dan mengunggah foto bukti. Saat retur dicatat, **stok belum berubah**; stok produk baru dikembalikan ketika admin menandai retur sebagai **"Sudah Diganti"** (barang pengganti diterima dari distributor). Admin juga dapat mengubah data retur dan melihat laporan retur per periode. *(Fitur baru: modul Retur, sisi admin.)*

---

## 55. Activity Diagram: Mengelola Laporan Ulasan dan Visibilitas Ulasan (Admin) (BARU)

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Daftar Laporan Ulasan di CMS]
    A --> B[Database: Mengambil Daftar Ulasan yang Dilaporkan]
    B --> C{Admin: Menentukan Tindakan}
    C -->|Sembunyikan Ulasan| D[Database: Mengatur isHidden Menjadi True]
    C -->|Tampilkan Kembali| E[Database: Mengatur isHidden Menjadi False]
    C -->|Abaikan Laporan| F[Database: Menghapus Laporan untuk Ulasan Tersebut]
    D --> End([Selesai])
    E --> End
    F --> End
```

Gambar 3.52f menggambarkan alur proses admin dalam memoderasi ulasan. Admin meninjau daftar ulasan yang dilaporkan customer, lalu dapat menyembunyikan ulasan yang melanggar, menampilkannya kembali, atau mengabaikan laporan apabila ulasan dinilai wajar. *(Fitur baru: moderasi ulasan oleh admin.)*

---

## RINGKASAN

| No | Activity Diagram | Aktor Utama |
|----|-----------------|-------------|
| 1 | Login (Customer) | Customer |
| 2 | Login (Admin) | Admin |
| 3 | Registrasi | Customer |
| 4 | Verifikasi Email | Customer |
| 5 | Logout (Customer) | Customer |
| 6 | Logout (Admin) | Admin |
| 7 | Reset Password | Customer |
| 8 | Melihat Daftar Produk | Customer |
| 9 | Mencari Produk | Customer |
| 10 | Melihat Detail Produk | Customer |
| 11 | Melihat Rating dan Review Produk | Customer |
| 12 | Menambahkan Produk ke Keranjang | Customer |
| 13 | Mengubah Jumlah Produk di Keranjang | Customer |
| 14 | Menghapus Produk dari Keranjang | Customer |
| 15 | Melakukan Checkout dan Membuat Pesanan | Customer |
| 16 | Melihat Daftar Pesanan (Customer) | Customer |
| 17 | Melihat Detail Pesanan (Customer) | Customer |
| 18 | Membatalkan Pesanan (Customer) | Customer |
| 19 | Melakukan Pembayaran (Transfer Bank / QRIS) | Customer |
| 20 | Memverifikasi Pembayaran | Admin |
| 21 | Melihat Status Pesanan | Customer |
| 22 | Memproses dan Mengirim Pesanan | Admin |
| 23 | Menandai Pesanan Terkirim dan Menyelesaikan | Admin |
| 24 | Melihat Profil Akun | Customer |
| 25 | Mengedit Profil | Customer |
| 26 | Mengganti Password | Customer |
| 27 | Melihat Daftar Alamat Pengiriman | Customer |
| 28 | Mengelola Alamat Pengiriman | Customer |
| 29 | Memberi Rating dan Review Produk | Customer |
| 30 | Melihat Daftar Produk (Admin) | Admin |
| 31 | Menambahkan Produk (Admin) | Admin |
| 32 | Mengedit Produk (Admin) | Admin |
| 33 | Menghapus Produk (Admin) | Admin |
| 34 | Mengelola Kategori | Admin |
| 35 | Mengelola Brand | Admin |
| 36 | Melihat Daftar Pesanan (Admin) | Admin |
| 37 | Melihat Detail Pesanan (Admin) | Admin |
| 38 | Membatalkan Pesanan (Admin) | Admin |
| 39 | Melihat Daftar Pengguna | Admin |
| 40 | Melihat Detail Pengguna | Admin |
| 41 | Mengaktifkan atau Menonaktifkan Pengguna | Admin |
| 42 | Melihat Pengaturan Toko | Admin |
| 43 | Mengedit Pengaturan Toko | Admin |
| 44 | Mengelola Rekening Bank | Admin |
| 45 | Mengelola Pengumuman | Admin |
| 46 | Mengelola Pengeluaran | Admin |
| 47 | Mengelola Pembayaran Distributor | Admin |
| 48 | Melihat Dashboard Statistik | Admin |
| 49 | Mengelola Banner | Admin |
| 50 | Melihat Saldo dan Riwayat Poin (BARU) | Customer |
| 51 | Mengelola Wishlist (BARU) | Customer |
| 52 | Melaporkan Ulasan (BARU) | Customer |
| 53 | Melihat Retur Pesanan (BARU) | Customer |
| 54 | Mengelola Retur Barang (BARU) | Admin |
| 55 | Mengelola Laporan Ulasan dan Visibilitas (BARU) | Admin |
