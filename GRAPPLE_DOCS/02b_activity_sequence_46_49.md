# ACTIVITY DIAGRAM & SEQUENCE DIAGRAM #46 - #49

> **Panduan Kolom Swimlane di draw.io:**
> - Node berlabel **`Customer:`** → letakkan di kolom **Customer**
> - Node berlabel **`Admin:`** → letakkan di kolom **Admin**
> - Node berlabel **`Sistem:`** → letakkan di kolom **Sistem**
> - Node berlabel **`Database:`** → letakkan di kolom **Database**
> - Node `Start` dan `End` → letakkan di kolom aktor utama diagram

---

## MANAJEMEN PENGELUARAN - ADMIN

---

## 46. Activity Diagram: Mengelola Pengeluaran

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Pengeluaran]
    A --> B[Sistem: Mengirimkan Permintaan Data Pengeluaran]
    B --> C[Database: Mengirimkan Data Seluruh Pengeluaran]
    C --> D[Sistem: Menampilkan Daftar Pengeluaran\nNama, Jumlah, Harga Satuan, Total Harga, Tanggal Transaksi]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Data Pengeluaran\nNama, Jumlah, Harga Satuan, Tanggal Transaksi, Catatan]
    F --> G{Sistem: Memvalidasi Data}
    G -->|Tidak Valid| H[Sistem: Menampilkan Pesan Error Validasi]
    H --> F[Admin: Mengisi Data Pengeluaran\nNama, Jumlah, Harga Satuan, Tanggal Transaksi, Catatan]
    G -->|Valid| I[Sistem: Menghitung Total Harga\nTotal = Jumlah x Harga Satuan]
    I --> J[Database: Menyimpan Data Pengeluaran Baru]
    J --> K[Sistem: Menampilkan Notifikasi Berhasil]
    K --> End([Selesai])

    E -->|Edit| L[Admin: Memilih Pengeluaran dan Mengubah Data]
    L --> M{Sistem: Memvalidasi Data Perubahan}
    M -->|Tidak Valid| N[Sistem: Menampilkan Pesan Error Validasi]
    N --> L[Admin: Memilih Pengeluaran dan Mengubah Data]
    M -->|Valid| O[Sistem: Menghitung Ulang Total Harga]
    O --> P[Database: Memperbarui Data Pengeluaran]
    P --> K[Sistem: Menampilkan Notifikasi Berhasil]

    E -->|Hapus| Q[Admin: Memilih Pengeluaran yang Akan Dihapus]
    Q --> R{Admin: Mengkonfirmasi Penghapusan?}
    R -->|Tidak| S[Sistem: Membatalkan Penghapusan]
    S --> End2([Selesai])
    R -->|Ya| T[Database: Menghapus Data Pengeluaran]
    T --> K[Sistem: Menampilkan Notifikasi Berhasil]
```

Gambar 3.46 menjelaskan alur proses admin dalam mengelola data pengeluaran operasional toko. Proses dimulai saat admin membuka halaman manajemen pengeluaran. Sistem mengambil data seluruh pengeluaran dari database dan menampilkannya dalam bentuk tabel yang mencakup nama pengeluaran, jumlah, harga satuan, total harga, dan tanggal transaksi. Admin dapat memilih tiga aksi. Untuk menambah pengeluaran, admin mengisi formulir berupa nama, jumlah, harga satuan, tanggal transaksi, dan catatan opsional. Sistem memvalidasi data yang dimasukkan; apabila tidak valid, sistem menampilkan pesan error. Jika valid, sistem menghitung total harga secara otomatis dengan mengalikan jumlah dan harga satuan, kemudian database menyimpan data pengeluaran baru. Untuk mengedit, admin memilih pengeluaran dan mengubah datanya. Sistem memvalidasi perubahan, menghitung ulang total harga, dan database memperbarui data. Untuk menghapus, admin memilih pengeluaran, mengkonfirmasi penghapusan, dan database menghapus data pengeluaran tersebut.

---

## 46. Sequence Diagram: Mengelola Pengeluaran

```mermaid
sequenceDiagram
    actor Admin
    participant vExpenses as vExpenses
    participant cExpense as cExpense
    participant sExpense as sExpense
    participant DB as Database

    Admin->>vExpenses: Buka halaman manajemen pengeluaran
    vExpenses->>cExpense: GET /expenses?page=1&sortField=transactionDate&sortOrder=desc
    cExpense->>sExpense: getAllExpenses(page, limit, search, sortField, sortOrder)
    sExpense->>DB: SELECT * FROM trx_expenses ORDER BY transaction_date DESC
    DB-->>sExpense: List pengeluaran + COUNT total items
    sExpense->>DB: SELECT SUM(total_price) FROM trx_expenses
    DB-->>sExpense: Total keseluruhan pengeluaran
    sExpense-->>cExpense: Return { data: expenses, meta: pagination, summary: totalExpense }
    cExpense-->>vExpenses: 200 - Daftar pengeluaran dengan pagination
    vExpenses-->>Admin: Tampilkan tabel pengeluaran (nama, jumlah, harga satuan, total, tanggal)

    alt Tambah pengeluaran
        Admin->>vExpenses: Isi form (nama, jumlah, harga satuan, tanggal transaksi, catatan)
        vExpenses->>cExpense: POST /expenses
        cExpense->>sExpense: createExpense(userId, data)
        sExpense->>sExpense: Validasi input dengan Zod schema
        sExpense->>sExpense: Capitalize nama pengeluaran
        sExpense->>sExpense: Hitung totalPrice = quantity x unitPrice
        sExpense->>DB: INSERT INTO trx_expenses (name, quantity, unit_price, total_price, transaction_date, note, created_by)
        DB-->>sExpense: Data pengeluaran baru
        sExpense-->>cExpense: Return expense
        cExpense-->>vExpenses: 201 - Pengeluaran berhasil dicatat
        vExpenses-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    else Edit pengeluaran
        Admin->>vExpenses: Ubah data pengeluaran yang dipilih
        vExpenses->>cExpense: PUT /expenses/:id
        cExpense->>sExpense: updateExpense(userId, id, data)
        sExpense->>sExpense: Validasi input dengan Zod schema
        sExpense->>DB: SELECT * FROM trx_expenses WHERE id = ?
        DB-->>sExpense: Data pengeluaran existing
        sExpense->>sExpense: Hitung ulang totalPrice = quantity x unitPrice
        sExpense->>DB: UPDATE trx_expenses SET name, quantity, unit_price, total_price, note, updated_by WHERE id = ?
        DB-->>sExpense: Data pengeluaran diperbarui
        sExpense-->>cExpense: Return updated expense
        cExpense-->>vExpenses: 200 - Pengeluaran berhasil diperbarui
        vExpenses-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    else Hapus pengeluaran
        Admin->>vExpenses: Klik hapus pada pengeluaran yang dipilih
        vExpenses-->>Admin: Tampilkan dialog konfirmasi penghapusan
        Admin->>vExpenses: Konfirmasi hapus
        vExpenses->>cExpense: DELETE /expenses/:id
        cExpense->>sExpense: deleteExpense(id)
        sExpense->>sExpense: Validasi ID dengan Zod schema
        sExpense->>DB: DELETE FROM trx_expenses WHERE id = ?
        DB-->>sExpense: OK
        sExpense-->>cExpense: Return success
        cExpense-->>vExpenses: 200 - Pengeluaran berhasil dihapus
        vExpenses-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    end
```

Gambar 3.46 merupakan sequence diagram dari proses Mengelola Pengeluaran oleh Admin. Proses mencakup empat sub-proses: melihat, mencatat, mengedit, dan menghapus data pengeluaran operasional toko. Pada saat melihat data, sExpense mengambil daftar pengeluaran beserta ringkasan total dari Database. Pada saat mencatat pengeluaran baru, sExpense memvalidasi input menggunakan Zod schema, melakukan kapitalisasi nama, menghitung total harga (jumlah dikali harga satuan), dan menyimpan ke Database. Pada saat mengedit, sExpense memeriksa data existing terlebih dahulu, menghitung ulang total harga berdasarkan perubahan, dan memperbarui data di Database. Data pengeluaran digunakan untuk keperluan laporan keuangan dan analisis statistik bisnis.

---

## MANAJEMEN DISTRIBUTOR - ADMIN

---

## 47. Activity Diagram: Mengelola Pembayaran Distributor

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Manajemen Distributor]
    A --> B[Sistem: Mengirimkan Permintaan Data Distributor]
    B --> C[Database: Mengirimkan Data Seluruh Pembayaran Distributor]
    C --> D[Sistem: Menampilkan Daftar Pembayaran Distributor\nNama Distributor, Tanggal Transaksi, Jumlah Pembayaran, Catatan]
    D --> E{Admin: Memilih Aksi}

    E -->|Tambah| F[Admin: Mengisi Data Pembayaran\nNama Distributor, Tanggal Transaksi, Jumlah Pembayaran, Catatan]
    F --> G{Sistem: Memvalidasi Data}
    G -->|Tidak Valid| H[Sistem: Menampilkan Pesan Error Validasi]
    H --> F[Admin: Mengisi Data Pembayaran\nNama Distributor, Tanggal Transaksi, Jumlah Pembayaran, Catatan]
    G -->|Valid| I[Database: Menyimpan Data Pembayaran Distributor Baru]
    I --> J[Sistem: Menampilkan Notifikasi Berhasil]
    J --> End([Selesai])

    E -->|Edit| K[Admin: Memilih Pembayaran dan Mengubah Data]
    K --> L{Sistem: Memvalidasi Data Perubahan}
    L -->|Tidak Valid| M[Sistem: Menampilkan Pesan Error Validasi]
    M --> K[Admin: Memilih Pembayaran dan Mengubah Data]
    L -->|Valid| N[Database: Memperbarui Data Pembayaran Distributor]
    N --> J[Sistem: Menampilkan Notifikasi Berhasil]

    E -->|Hapus| O[Admin: Memilih Pembayaran yang Akan Dihapus]
    O --> P{Admin: Mengkonfirmasi Penghapusan?}
    P -->|Tidak| Q[Sistem: Membatalkan Penghapusan]
    Q --> End2([Selesai])
    P -->|Ya| R[Database: Menghapus Data Pembayaran Distributor]
    R --> J[Sistem: Menampilkan Notifikasi Berhasil]
```

Gambar 3.47 menjelaskan alur proses admin dalam mengelola data pembayaran kepada distributor. Proses dimulai saat admin membuka halaman manajemen distributor. Sistem mengambil data seluruh pembayaran distributor dari database dan menampilkannya dalam bentuk tabel yang mencakup nama distributor, tanggal transaksi, jumlah pembayaran, dan catatan. Admin dapat memilih tiga aksi. Untuk menambah pembayaran, admin mengisi formulir berupa nama distributor, tanggal transaksi, jumlah pembayaran, dan catatan opsional. Sistem memvalidasi data yang dimasukkan; apabila tidak valid, sistem menampilkan pesan error. Jika valid, database menyimpan data pembayaran distributor baru dan sistem menampilkan notifikasi berhasil. Untuk mengedit, admin memilih pembayaran yang ingin diubah, mengubah datanya, dan database memperbarui setelah validasi berhasil. Untuk menghapus, admin memilih pembayaran, mengkonfirmasi penghapusan, dan database menghapus data pembayaran distributor tersebut.

---

## 47. Sequence Diagram: Mengelola Pembayaran Distributor

```mermaid
sequenceDiagram
    actor Admin
    participant vDistributors as vDistributors
    participant cDistributor as cDistributor
    participant sDistributor as sDistributor
    participant DB as Database

    Admin->>vDistributors: Buka halaman pembayaran distributor
    vDistributors->>cDistributor: GET /distributors?page=1&sortField=transactionDate&sortOrder=desc
    cDistributor->>sDistributor: getAllDistributors(page, limit, search, sortField, sortOrder)
    sDistributor->>DB: SELECT * FROM trx_distributors ORDER BY transaction_date DESC
    DB-->>sDistributor: List pembayaran distributor + COUNT total items
    sDistributor-->>cDistributor: Return { data: distributors, meta: pagination }
    cDistributor-->>vDistributors: 200 - Daftar pembayaran distributor
    vDistributors-->>Admin: Tampilkan tabel pembayaran distributor (nama, tanggal, jumlah, catatan)

    alt Tambah pembayaran
        Admin->>vDistributors: Isi form (nama distributor, tanggal transaksi, jumlah pembayaran, catatan)
        vDistributors->>cDistributor: POST /distributors
        cDistributor->>sDistributor: createDistributor(userId, data)
        sDistributor->>sDistributor: Validasi input dengan Zod schema
        sDistributor->>sDistributor: Capitalize nama distributor
        sDistributor->>DB: INSERT INTO trx_distributors (name, transaction_date, amount, note, created_by)
        DB-->>sDistributor: Data pembayaran baru
        sDistributor-->>cDistributor: Return distributor
        cDistributor-->>vDistributors: 201 - Pembayaran berhasil dicatat
        vDistributors-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    else Edit pembayaran
        Admin->>vDistributors: Ubah data pembayaran yang dipilih
        vDistributors->>cDistributor: PUT /distributors/:id
        cDistributor->>sDistributor: updateDistributor(userId, id, data)
        sDistributor->>sDistributor: Validasi input dengan Zod schema
        sDistributor->>DB: SELECT * FROM trx_distributors WHERE id = ?
        DB-->>sDistributor: Data pembayaran existing
        alt Data tidak ditemukan
            sDistributor-->>cDistributor: 404 - Data tidak ditemukan
        end
        sDistributor->>DB: UPDATE trx_distributors SET name, transaction_date, amount, note, updated_by WHERE id = ?
        DB-->>sDistributor: Data pembayaran diperbarui
        sDistributor-->>cDistributor: Return updated distributor
        cDistributor-->>vDistributors: 200 - Pembayaran berhasil diperbarui
        vDistributors-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    else Hapus pembayaran
        Admin->>vDistributors: Klik hapus pada pembayaran yang dipilih
        vDistributors-->>Admin: Tampilkan dialog konfirmasi penghapusan
        Admin->>vDistributors: Konfirmasi hapus
        vDistributors->>cDistributor: DELETE /distributors/:id
        cDistributor->>sDistributor: deleteDistributor(id)
        sDistributor->>sDistributor: Validasi ID dengan Zod schema
        sDistributor->>DB: DELETE FROM trx_distributors WHERE id = ?
        DB-->>sDistributor: OK
        sDistributor-->>cDistributor: Return success
        cDistributor-->>vDistributors: 200 - Pembayaran berhasil dihapus
        vDistributors-->>Admin: Tampilkan notifikasi berhasil dan perbarui tabel
    end
```

Gambar 3.47 merupakan sequence diagram dari proses Mengelola Pembayaran Distributor oleh Admin. Proses mencakup empat sub-proses: melihat, mencatat, mengedit, dan menghapus data pembayaran kepada distributor. Pada saat melihat data, sDistributor mengambil daftar pembayaran dengan pagination dan sorting berdasarkan tanggal transaksi secara descending. Pada saat mencatat pembayaran baru, sDistributor memvalidasi input menggunakan Zod schema, melakukan kapitalisasi nama distributor, dan menyimpan ke Database. Pada saat mengedit, sDistributor memeriksa apakah data existing ditemukan terlebih dahulu sebelum melakukan pembaruan. Data pembayaran distributor ini digunakan untuk menghitung laba bersih dan diintegrasikan ke dalam laporan statistik bulanan pada dashboard admin.

---

## LAPORAN DAN STATISTIK - ADMIN

---

## 48. Activity Diagram: Melihat Dashboard Statistik

```mermaid
flowchart TD
    Start([Mulai]) --> A[Admin: Membuka Halaman Dashboard]
    A --> B[Sistem: Mengirimkan Permintaan Data Statistik Umum]
    B --> C[Database: Menghitung Total Produk, Kategori,\nPengguna, Pesanan, dan Pendapatan]
    C --> D[Sistem: Menampilkan Ringkasan Statistik Dashboard]
    D --> E{Admin: Ingin Melihat Detail Statistik?}

    E -->|Penjualan Bulanan| F[Admin: Memilih Tahun untuk Filter]
    F --> F2[Sistem: Mengirimkan Permintaan Data Penjualan Bulanan]
    F2 --> F3[Database: Menghitung Total Pendapatan dan\nJumlah Pesanan Per Bulan]
    F3 --> F4[Sistem: Menampilkan Grafik Penjualan Bulanan]
    F4 --> End([Selesai])

    E -->|Produk Terlaris| G[Admin: Memilih Tahun dan Bulan untuk Filter]
    G --> G2[Sistem: Mengirimkan Permintaan Data Produk Terlaris]
    G2 --> G3[Database: Menghitung Produk dengan\nTotal Penjualan Tertinggi]
    G3 --> G4[Sistem: Menampilkan Daftar Produk Terlaris\nNama, Gambar, Harga, Total Terjual, Pendapatan]
    G4 --> End([Selesai])

    E -->|Kategori Terlaris| H[Admin: Memilih Tahun dan Bulan untuk Filter]
    H --> H2[Sistem: Mengirimkan Permintaan Data Kategori Terlaris]
    H2 --> H3[Database: Menghitung Kategori dengan\nTotal Penjualan Tertinggi]
    H3 --> H4[Sistem: Menampilkan Daftar Kategori Terlaris\nNama Kategori, Total Terjual, Pendapatan]
    H4 --> End([Selesai])

    E -->|Metode Pembayaran| I[Admin: Memilih Tahun dan Bulan untuk Filter]
    I --> I2[Sistem: Mengirimkan Permintaan Statistik Pembayaran]
    I2 --> I3[Database: Menghitung Distribusi\nMetode Pembayaran]
    I3 --> I4[Sistem: Menampilkan Grafik Metode Pembayaran\nBank Transfer, QRIS, COD]
    I4 --> End([Selesai])

    E -->|Opsi Pengiriman| J[Admin: Memilih Tahun dan Bulan untuk Filter]
    J --> J2[Sistem: Mengirimkan Permintaan Statistik Pengiriman]
    J2 --> J3[Database: Menghitung Distribusi\nTipe Pesanan PICKUP vs DELIVERY]
    J3 --> J4[Sistem: Menampilkan Grafik Opsi Pengiriman]
    J4 --> End([Selesai])

    E -->|Pembayaran Distributor| K[Admin: Memilih Tahun untuk Filter]
    K --> K2[Sistem: Mengirimkan Permintaan Data Pembayaran Distributor]
    K2 --> K3[Database: Menghitung Total Pembayaran\nDistributor Per Bulan]
    K3 --> K4[Sistem: Menampilkan Grafik Pembayaran Distributor Bulanan]
    K4 --> End([Selesai])

    E -->|Tidak| End([Selesai])
```

Gambar 3.48 menjelaskan alur proses admin dalam melihat dashboard statistik penjualan. Proses dimulai saat admin membuka halaman dashboard. Sistem mengirimkan permintaan data statistik umum ke database, yang menghitung total produk, kategori, pengguna (non-admin), pesanan, dan total pendapatan dari pesanan yang berstatus COMPLETED. Sistem menampilkan ringkasan statistik pada dashboard. Admin dapat memilih untuk melihat detail statistik lebih lanjut. Jika memilih penjualan bulanan, admin memilih tahun sebagai filter dan sistem menampilkan grafik total pendapatan serta jumlah pesanan per bulan. Jika memilih produk terlaris, admin dapat memfilter berdasarkan tahun dan bulan, kemudian sistem menampilkan daftar produk dengan penjualan tertinggi beserta nama, gambar, harga, total terjual, dan pendapatan. Jika memilih kategori terlaris, sistem menampilkan daftar kategori dengan total penjualan dan pendapatan tertinggi. Jika memilih metode pembayaran, sistem menampilkan grafik distribusi metode pembayaran (Bank Transfer, QRIS, COD). Jika memilih opsi pengiriman, sistem menampilkan perbandingan tipe pesanan PICKUP versus DELIVERY. Jika memilih pembayaran distributor, sistem menampilkan grafik total pembayaran kepada distributor per bulan.

---

## 48. Sequence Diagram: Melihat Dashboard Statistik

```mermaid
sequenceDiagram
    actor Admin
    participant vDashboard as vDashboard
    participant cStatistics as cStatistics
    participant sStatistics as sStatistics
    participant DB as Database

    Admin->>vDashboard: Buka halaman dashboard statistik

    par Mengambil data statistik secara paralel
        vDashboard->>cStatistics: GET /statistics
        cStatistics->>sStatistics: getDashboardStatistics()
        sStatistics->>DB: SELECT COUNT(*) FROM mst_products
        sStatistics->>DB: SELECT COUNT(*) FROM mst_categories
        sStatistics->>DB: SELECT COUNT(*) FROM mst_users WHERE role != ADMIN
        sStatistics->>DB: SELECT COUNT(*) FROM trx_orders
        sStatistics->>DB: SELECT SUM(total_price) FROM trx_orders WHERE order_status = COMPLETED
        DB-->>sStatistics: Total produk, kategori, pengguna, pesanan, pendapatan
        sStatistics-->>cStatistics: Return { statistics: { totalProducts, totalCategories, totalUsers, totalOrders, totalRevenue } }
        cStatistics-->>vDashboard: 200 - Statistik umum
    and
        vDashboard->>cStatistics: GET /statistics/monthly-sales?year=2026
        cStatistics->>sStatistics: getMonthlySales(year)
        sStatistics->>DB: SELECT MONTH(updated_at), SUM(total_price), COUNT(id) FROM trx_orders WHERE status=COMPLETED GROUP BY MONTH
        DB-->>sStatistics: Data penjualan per bulan (12 bulan)
        sStatistics-->>cStatistics: Return { monthlySales: [{month, totalRevenue, totalOrders}] }
        cStatistics-->>vDashboard: 200 - Data grafik penjualan bulanan
    and
        vDashboard->>cStatistics: GET /statistics/top-selling-products?year=2026&topCount=5
        cStatistics->>sStatistics: getTopSellingProducts(year, topCount, month)
        sStatistics->>DB: SELECT p.name, SUM(oi.quantity), SUM(oi.subtotal) FROM trx_order_items JOIN mst_products JOIN trx_orders WHERE COMPLETED GROUP BY p.id ORDER BY totalSales DESC LIMIT 5
        DB-->>sStatistics: Produk terlaris
        sStatistics-->>cStatistics: Return { topSellingProducts: [{name, totalSales, totalRevenue, imageUrl, price}] }
        cStatistics-->>vDashboard: 200 - Produk terlaris
    and
        vDashboard->>cStatistics: GET /statistics/top-categories?year=2026&topCount=5
        cStatistics->>sStatistics: getTopCategories(year, topCount, month)
        sStatistics->>DB: SELECT c.name, SUM(oi.quantity), SUM(oi.subtotal) FROM trx_order_items JOIN mst_products JOIN mst_categories JOIN trx_orders WHERE COMPLETED GROUP BY c.name LIMIT 5
        DB-->>sStatistics: Kategori terlaris
        sStatistics-->>cStatistics: Return { topCategories: [{category, totalSales, totalRevenue}] }
        cStatistics-->>vDashboard: 200 - Kategori terlaris
    and
        vDashboard->>cStatistics: GET /statistics/top-payment-methods?year=2026&topCount=5
        cStatistics->>sStatistics: getTopPaymentMethods(year, topCount, month)
        sStatistics->>DB: SELECT payment_method, COUNT(id), SUM(subtotal) FROM trx_orders JOIN trx_order_items WHERE COMPLETED GROUP BY payment_method
        DB-->>sStatistics: Distribusi metode pembayaran
        sStatistics-->>cStatistics: Return { topPaymentMethods: [{paymentMethod, totalTransactions, totalRevenue}] }
        cStatistics-->>vDashboard: 200 - Metode pembayaran populer
    and
        vDashboard->>cStatistics: GET /statistics/top-delivery-options?year=2026&topCount=5
        cStatistics->>sStatistics: getTopDeliveryOptions(year, topCount, month)
        sStatistics->>DB: SELECT order_type, COUNT(id), SUM(total_price) FROM trx_orders WHERE COMPLETED GROUP BY order_type
        DB-->>sStatistics: Distribusi opsi pengiriman
        sStatistics-->>cStatistics: Return { topDeliveryOptions: [{orderType, totalTransactions, totalRevenue}] }
        cStatistics-->>vDashboard: 200 - Opsi pengiriman populer
    and
        vDashboard->>cStatistics: GET /statistics/monthly-distributor-payments?year=2026
        cStatistics->>sStatistics: getMonthlyDistributorPayments(year)
        sStatistics->>DB: SELECT MONTH(transaction_date), SUM(amount), COUNT(id) FROM trx_distributors GROUP BY MONTH
        DB-->>sStatistics: Pembayaran distributor per bulan (12 bulan)
        sStatistics-->>cStatistics: Return { monthlyDistributorPayments: [{month, totalAmount, totalTransactions}] }
        cStatistics-->>vDashboard: 200 - Data pembayaran distributor bulanan
    and
        vDashboard->>cStatistics: GET /statistics/available-years
        cStatistics->>sStatistics: getAvailableYears()
        sStatistics->>DB: SELECT DISTINCT YEAR(updated_at) FROM trx_orders UNION SELECT DISTINCT YEAR(transaction_date) FROM trx_distributors
        DB-->>sStatistics: Daftar tahun yang memiliki data
        sStatistics-->>cStatistics: Return { availableYears: [2026, 2025, ...] }
        cStatistics-->>vDashboard: 200 - Tahun yang tersedia untuk filter
    end

    vDashboard-->>Admin: Tampilkan dashboard lengkap dengan grafik penjualan, tabel produk terlaris, kategori, metode pembayaran, dan statistik lainnya
```

Gambar 3.48 merupakan sequence diagram dari proses Melihat Dashboard Statistik oleh Admin. Proses dimulai ketika Admin membuka halaman dashboard. vDashboard melakukan beberapa permintaan secara paralel ke cStatistics untuk mengambil berbagai data analitik. Pertama, statistik umum yang mencakup total produk, kategori, pengguna non-admin, pesanan, dan total pendapatan dari pesanan COMPLETED. Kedua, data penjualan bulanan yang menampilkan total pendapatan dan jumlah pesanan per bulan selama satu tahun. Ketiga, produk terlaris berdasarkan total quantity terjual dari order items. Keempat, kategori terlaris berdasarkan penjualan. Kelima, distribusi metode pembayaran (Bank Transfer, QRIS, COD). Keenam, distribusi opsi pengiriman (PICKUP vs DELIVERY). Ketujuh, pembayaran distributor per bulan. Terakhir, daftar tahun yang memiliki data untuk keperluan filter. sStatistics mengeksekusi query agregasi ke Database menggunakan raw SQL dan mengembalikan data untuk ditampilkan dalam bentuk grafik dan tabel pada dashboard.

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
    F --> G{Admin: Memilih Aksi}

    G -->|Edit| P[Admin: Mengklik Tombol Edit pada Banner]
    P --> Q[Sistem: Mengambil Detail Banner dan\nMenampilkan Form Edit dengan Data Saat Ini]
    Q --> R[Admin: Mengubah Data Banner\ndan/atau Mengunggah Gambar Baru]
    R --> S{Sistem: Ada Gambar Baru?}
    S -->|Ya| T[Sistem: Mengunggah Gambar Baru ke Cloudinary]
    T --> U[Database: Memperbarui Data Banner Beserta URL Baru]
    S -->|Tidak| V[Database: Memperbarui Data Banner\nTanpa Mengubah Gambar]
    U --> W[Sistem: Menampilkan Notifikasi Banner Berhasil Diperbarui]
    V --> W[Sistem: Menampilkan Notifikasi Banner Berhasil Diperbarui]
    W --> End2([Selesai])

    G -->|Lihat Gambar| CC[Admin: Mengklik Tombol Lihat Gambar]
    CC --> DD[Sistem: Menampilkan Gambar Banner dalam Modal]
    DD --> End5([Selesai])
```

Gambar 3.49 menjelaskan alur proses admin dalam mengelola banner yang ditampilkan di halaman utama aplikasi customer. Proses dimulai saat admin membuka halaman manajemen banner. Sistem mengambil data seluruh banner dari database. Jika tidak ditemukan banner, sistem menampilkan pesan belum ada banner. Jika ditemukan, sistem menampilkan daftar banner beserta nama, deskripsi, urutan tampil, tipe media, dan tanggal. Admin dapat memilih dua aksi. Untuk mengedit, admin mengklik tombol edit pada banner yang dipilih, sistem mengambil detail banner dan menampilkan formulir dengan data saat ini. Admin dapat mengubah data seperti nama, deskripsi, urutan tampil, tipe link (produk, kategori, brand, pencarian, atau kustom), nilai link tujuan, serta dapat mengunggah gambar baru untuk mengganti gambar yang ada. Jika ada gambar baru, sistem mengunggahnya ke Cloudinary dan memperbarui URL gambar di database; jika tidak, database hanya memperbarui data lainnya tanpa mengubah gambar yang sudah ada. Untuk melihat gambar, admin mengklik tombol lihat dan sistem menampilkan gambar banner dalam modal.

---

## 49. Sequence Diagram: Mengelola Banner

```mermaid
sequenceDiagram
    actor Admin
    participant vBanner as vBanner
    participant cMedia as cMedia
    participant sMedia as sMedia
    participant Cloudinary as Cloudinary
    participant DB as Database

    Admin->>vBanner: Buka halaman manajemen banner
    vBanner->>cMedia: GET /media?mediaType=Banner
    cMedia->>sMedia: getAllMedia(query)
    sMedia->>DB: findMany(mediaType, sortBy, pagination)
    DB-->>sMedia: List banner
    sMedia-->>cMedia: Return banners
    cMedia-->>vBanner: 200 - Daftar banner
    vBanner-->>Admin: Tampilkan daftar banner dengan preview gambar

    alt Edit banner
        Admin->>vBanner: Klik tombol edit pada banner
        vBanner->>cMedia: GET /media/:id
        cMedia->>sMedia: getMediaById(id)
        sMedia->>DB: findUnique(id)
        DB-->>sMedia: Detail banner
        sMedia-->>cMedia: Return banner
        cMedia-->>vBanner: 200 - Detail banner
        vBanner-->>Admin: Tampilkan form edit dengan data banner saat ini

        Admin->>vBanner: Ubah data banner dan/atau upload gambar baru
        vBanner->>cMedia: PUT /media/:id (multipart/form-data)
        cMedia->>sMedia: updateMedia(userId, id, data, file)
        alt Ada gambar baru yang diunggah
            sMedia->>Cloudinary: uploadImage(file)
            Cloudinary-->>sMedia: URL gambar baru
            sMedia->>DB: update(id, data, urlBaru)
        else Tidak ada gambar baru
            sMedia->>DB: update(id, data, urlLama)
        end
        DB-->>sMedia: Data banner diperbarui
        sMedia-->>cMedia: Return updated banner
        cMedia-->>vBanner: 200 - Banner berhasil diperbarui
        vBanner-->>Admin: Tampilkan notifikasi berhasil dan perbarui daftar banner
    else Lihat gambar banner
        Admin->>vBanner: Klik tombol lihat gambar
        vBanner-->>Admin: Tampilkan gambar banner dalam modal popup
    end
```

Gambar 3.49 merupakan sequence diagram dari proses Mengelola Banner oleh Admin. Proses dimulai saat Admin membuka halaman manajemen banner. vBanner mengirimkan permintaan GET /media?mediaType=Banner ke cMedia, yang diteruskan ke sMedia. sMedia melakukan query findMany ke Database untuk mengambil data media dengan tipe Banner yang diurutkan berdasarkan sequence. Setelah data diperoleh, daftar banner ditampilkan kepada Admin beserta preview gambar. Proses mencakup dua sub-proses utama. Pada pengeditan banner, Admin mengklik tombol edit pada banner yang dipilih. vBanner memanggil GET /media/:id untuk mengambil detail banner melalui getMediaById(id), kemudian menampilkan form edit dengan data banner saat ini. Admin dapat mengubah data seperti nama, deskripsi, urutan, tipe link, nilai link, serta dapat mengunggah gambar baru. vBanner mengirimkan PUT /media/:id ke cMedia, yang diteruskan ke sMedia melalui updateMedia(userId, id, data, file). Apabila Admin mengunggah gambar baru, sMedia mengunggah file ke Cloudinary untuk mendapatkan URL gambar baru, kemudian memperbarui data banner beserta URL baru ke Database. Apabila tidak ada gambar baru yang diunggah, sMedia tetap menggunakan URL gambar lama dan hanya memperbarui data lainnya ke Database. Pada fitur lihat gambar, Admin mengklik tombol lihat gambar dan sistem menampilkan gambar banner dalam modal popup secara langsung tanpa request tambahan ke server.

---

## RINGKASAN DIAGRAM #46 - #49

| No | Diagram | Jenis | Aktor |
|----|---------|-------|-------|
| 46 | Mengelola Pengeluaran | Activity + Sequence | Admin |
| 47 | Mengelola Pembayaran Distributor | Activity + Sequence | Admin |
| 48 | Melihat Dashboard Statistik | Activity + Sequence | Admin |
| 49 | Mengelola Banner | Activity + Sequence | Admin |
