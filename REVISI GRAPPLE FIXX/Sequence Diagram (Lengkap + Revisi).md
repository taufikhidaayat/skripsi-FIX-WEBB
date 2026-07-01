# SEQUENCE DIAGRAM - SISTEM E-COMMERCE
### Versi Lengkap (Sesuai Sistem Terkini)

> **Tentang dokumen ini.** Dokumen ini berisi **seluruh** sequence diagram sistem secara berurutan (sama seperti di skripsi), sudah disesuaikan dengan sistem terkini. Penanda pada judul:
> - **(REVISI)** = diagram lama yang isinya diperbarui (nomor & nomor Gambar tetap sama). Ada **4**: No. 10 (Gambar 3.62), No. 15 (Gambar 3.67), No. 19 (Gambar 3.71), No. 29 (Gambar 3.81).
> - **(BARU)** = fitur baru pasca-seminar, ditambahkan di akhir sebagai **Gambar 3.101a–3.101f** (No. 50–55) agar nomor Gambar lama tidak bergeser.
> - Diagram tanpa penanda = **tidak berubah** dari versi seminar.
>
> **Urutan Gambar:** Sequence Diagram = Gambar 3.53 (No. 1) s/d 3.101 (No. 49), lalu tambahan 3.101a–3.101f (No. 50–55).

## Daftar Sequence Diagram

| No | Nama Sequence Diagram | Aktor |
|----|----------------------|-------|
| 1 | Login (Customer) | Customer |
| 2 | Login (Admin) | Admin |
| 3 | Registrasi Akun | Customer |
| 4 | Verifikasi Email | Customer |
| 5 | Logout (Customer) | Customer |
| 6 | Logout (Admin) | Admin |
| 7 | Reset Password | Customer |
| 8 | Melihat Daftar Produk | Customer |
| 9 | Mencari Produk | Customer |
| 10 | Melihat Detail Produk | Customer |
| 11 | Melihat Rating & Review Produk | Customer |
| 12 | Menambahkan Produk ke Keranjang | Customer |
| 13 | Mengubah Jumlah Item Keranjang | Customer |
| 14 | Menghapus Item dari Keranjang | Customer |
| 15 | Checkout & Membuat Pesanan | Customer |
| 16 | Melihat Daftar Pesanan (Customer) | Customer |
| 17 | Melihat Detail Pesanan (Customer) | Customer |
| 18 | Membatalkan Pesanan (Customer) | Customer |
| 19 | Pembayaran Transfer Bank / QRIS | Customer |
| 20 | Verifikasi Pembayaran (Admin) | Admin |
| 21 | Melihat Status Pesanan (Customer) | Customer |
| 22 | Memproses & Mengirim Pesanan (Admin) | Admin |
| 23 | Menandai Terkirim & Menyelesaikan (Admin) | Admin |
| 24 | Melihat Profil Akun | Customer |
| 25 | Mengedit Profil | Customer |
| 26 | Mengganti Password | Customer |
| 27 | Melihat Daftar Alamat | Customer |
| 28 | Mengelola Alamat | Customer |
| 29 | Memberi Rating & Review | Customer |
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
| 41 | Mengaktifkan / Menonaktifkan Pengguna | Admin |
| 42 | Melihat Pengaturan Toko | Admin |
| 43 | Mengedit Pengaturan Toko | Admin |
| 44 | Mengelola Rekening Bank | Admin |
| 45 | Mengelola Pengumuman | Admin |
| 46 | Mengelola Pengeluaran | Admin |
| 47 | Mengelola Pembayaran Distributor | Admin |
| 48 | Melihat Dashboard Statistik | Admin |
| 49 | Mengelola Banner | Admin |
| 50 | Melihat Saldo & Riwayat Poin (BARU) | Customer |
| 51 | Mengelola Wishlist (BARU) | Customer |
| 52 | Melaporkan Ulasan (BARU) | Customer |
| 53 | Melihat Retur Pesanan (BARU) | Customer |
| 54 | Mengelola Retur Barang (BARU) | Admin |
| 55 | Mengelola Laporan Ulasan & Visibilitas (BARU) | Admin |

---

## 1. Sequence Diagram: Login (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vLogin
    participant cAuth
    participant sAuth
    participant DB

    Customer->>vLogin: memasukkan email dan password
    activate vLogin
    vLogin->>cAuth: login(email, password)
    activate cAuth
    cAuth->>sAuth: login(email, password)
    activate sAuth
    sAuth->>DB: findUser(email)
    activate DB
    DB-->>sAuth: data user
    deactivate DB

    alt login gagal
        sAuth-->>cAuth: login failed
        cAuth-->>vLogin: login failed
        vLogin-->>Customer: pesan "Email atau password salah"
    else login berhasil
        sAuth->>DB: updateLastLogin(userId)
        activate DB
        DB-->>sAuth: success update
        deactivate DB
        sAuth-->>cAuth: data user dan token
        cAuth-->>vLogin: success login
        vLogin-->>Customer: halaman utama
    end
    deactivate sAuth
    deactivate cAuth
    deactivate vLogin
```

Gambar 3.53 merupakan sequence diagram dari login Customer. Proses login dimulai ketika Customer menginisiasi tindakan dengan memasukkan email dan password pada antarmuka vLogin. vLogin kemudian memanggil login(email, password) ke cAuth. Selanjutnya, cAuth memanggil login(email, password) pada sAuth. Fungsi ini berinteraksi dengan DB melalui findUser(email) untuk mencari data pengguna. Apabila login gagal karena data tidak valid atau akun belum diverifikasi, informasi kegagalan diteruskan kembali ke sAuth, kemudian ke cAuth, dan akhirnya ke Customer dengan pesan "Email atau password salah". Apabila login berhasil, sAuth memperbarui data login terakhir melalui updateLastLogin(userId). Setelah DB mengonfirmasi success update, data user dan token diteruskan kembali ke sAuth, kemudian ke cAuth, dan akhirnya ke vLogin. Sistem mengarahkan Customer ke halaman utama.

---

## 2. Sequence Diagram: Login (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vLogin
    participant cAuth
    participant sAuth
    participant DB

    Admin->>vLogin: memasukkan email dan password admin
    activate vLogin
    vLogin->>cAuth: login(email, password)
    activate cAuth
    cAuth->>sAuth: login(email, password)
    activate sAuth
    sAuth->>DB: findUser(email)
    activate DB
    DB-->>sAuth: data user
    deactivate DB

    alt login gagal
        sAuth-->>cAuth: login failed
        cAuth-->>vLogin: login failed
        vLogin-->>Admin: pesan kesalahan login
    else login berhasil
        sAuth->>DB: updateLastLogin(userId)
        activate DB
        DB-->>sAuth: success update
        deactivate DB
        sAuth-->>cAuth: data user dan token
        cAuth-->>vLogin: success login
        vLogin->>vLogin: cek role admin
        alt role bukan admin
            vLogin-->>Admin: pesan "Akses ditolak"
        else role admin valid
            vLogin-->>Admin: halaman dashboard CMS
        end
    end
    deactivate sAuth
    deactivate cAuth
    deactivate vLogin
```

Gambar 3.54 merupakan sequence diagram dari login Admin pada sistem CMS. Proses login dimulai ketika Admin menginisiasi tindakan dengan memasukkan email dan password pada antarmuka vLogin. vLogin kemudian memanggil login(email, password) ke cAuth. Selanjutnya, cAuth memanggil login(email, password) pada sAuth. Fungsi ini berinteraksi dengan DB melalui findUser(email) untuk mencari data pengguna. Apabila login gagal, informasi kegagalan diteruskan kembali ke sAuth, kemudian ke cAuth, dan akhirnya ke Admin dengan pesan kesalahan. Apabila login berhasil, sAuth memperbarui data login terakhir melalui updateLastLogin(userId). Setelah DB mengonfirmasi success update, token diteruskan kembali ke vLogin. vLogin kemudian memeriksa role pengguna; apabila role bukan admin, sistem menampilkan pesan "Akses ditolak". Apabila role admin valid, sistem mengarahkan Admin ke halaman dashboard CMS.

---

## 3. Sequence Diagram: Registrasi Akun

```mermaid
sequenceDiagram
    actor Customer
    participant vRegister
    participant cUser
    participant sUser
    participant DB
    participant Email

    Customer->>vRegister: mengisi form registrasi
    activate vRegister
    vRegister->>cUser: register(name, email, password)
    activate cUser
    cUser->>sUser: register(name, email, password)
    activate sUser
    sUser->>DB: checkEmail(email)
    activate DB
    DB-->>sUser: hasil pengecekan
    deactivate DB

    alt email sudah terdaftar
        sUser-->>cUser: email sudah digunakan
        cUser-->>vRegister: email sudah digunakan
        vRegister-->>Customer: pesan "Email sudah digunakan"
    else email belum terdaftar
        sUser->>DB: storeUser(name, email, password)
        activate DB
        DB-->>sUser: success store
        deactivate DB
        sUser->>Email: kirim email verifikasi
        activate Email
        Email-->>Customer: email dengan link verifikasi
        deactivate Email
        sUser-->>cUser: success register
        cUser-->>vRegister: success register
        vRegister-->>Customer: pesan "Cek email Anda"
    end
    deactivate sUser
    deactivate cUser
    deactivate vRegister
```

Gambar 3.55 merupakan sequence diagram dari registrasi akun. Proses registrasi dimulai ketika Customer menginisiasi tindakan dengan mengisi form registrasi pada antarmuka vRegister. vRegister kemudian memanggil register(name, email, password) ke cUser. Selanjutnya, cUser memanggil register(name, email, password) pada sUser. Fungsi ini berinteraksi dengan DB melalui checkEmail(email) untuk memeriksa keunikan email. Apabila email sudah terdaftar, informasi ini diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke Customer dengan pesan "Email sudah digunakan". Apabila email belum terdaftar, sUser menyimpan data pengguna melalui storeUser(name, email, password). Setelah DB mengonfirmasi success store, sUser mengirimkan email verifikasi melalui Email. Informasi keberhasilan diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vRegister. Sistem menampilkan pesan "Cek email Anda" kepada Customer.

---

## 4. Sequence Diagram: Verifikasi Email

```mermaid
sequenceDiagram
    actor Customer
    participant vVerifyEmail
    participant cUser
    participant sUser
    participant DB

    Customer->>vVerifyEmail: klik link verifikasi di email
    activate vVerifyEmail
    vVerifyEmail->>cUser: verifyEmail(token)
    activate cUser
    cUser->>sUser: verifyEmail(token)
    activate sUser
    sUser->>DB: findUserByToken(token)
    activate DB
    DB-->>sUser: data user
    deactivate DB

    alt token tidak valid
        sUser-->>cUser: token tidak valid
        cUser-->>vVerifyEmail: token tidak valid
        vVerifyEmail-->>Customer: pesan "Link tidak valid"
    else token valid
        sUser->>DB: updateVerified(userId)
        activate DB
        DB-->>sUser: success update
        deactivate DB
        sUser-->>cUser: success verify
        cUser-->>vVerifyEmail: success verify
        vVerifyEmail-->>Customer: halaman login
    end
    deactivate sUser
    deactivate cUser
    deactivate vVerifyEmail
```

Gambar 3.56 merupakan sequence diagram dari verifikasi email. Proses verifikasi dimulai ketika Customer menginisiasi tindakan dengan mengklik link verifikasi yang diterima melalui email pada antarmuka vVerifyEmail. vVerifyEmail kemudian memanggil verifyEmail(token) ke cUser. Selanjutnya, cUser memanggil verifyEmail(token) pada sUser. Fungsi ini berinteraksi dengan DB melalui findUserByToken(token) untuk mencari data pengguna. Apabila token tidak valid atau sudah kadaluarsa, informasi ini diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke Customer dengan pesan "Link tidak valid". Apabila token valid, sUser memperbarui status verifikasi melalui updateVerified(userId). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vVerifyEmail. Sistem mengarahkan Customer ke halaman login.

---

## 5. Sequence Diagram: Logout (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vHeader

    Customer->>vHeader: klik tombol logout
    activate vHeader
    vHeader->>vHeader: hapus cookie token
    vHeader-->>Customer: halaman login
    deactivate vHeader
```

Gambar 3.57 merupakan sequence diagram dari logout Customer. Proses logout dimulai ketika Customer menginisiasi tindakan dengan mengklik tombol logout pada antarmuka vHeader. vHeader kemudian menghapus cookie token yang tersimpan di browser. Setelah cookie berhasil dihapus, sistem mengarahkan Customer kembali ke halaman login.

---

## 6. Sequence Diagram: Logout (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vHeader

    Admin->>vHeader: klik tombol logout
    activate vHeader
    vHeader->>vHeader: hapus cookie token
    vHeader-->>Admin: halaman login CMS
    deactivate vHeader
```

Gambar 3.58 merupakan sequence diagram dari logout Admin pada CMS. Proses logout dimulai ketika Admin menginisiasi tindakan dengan mengklik tombol logout pada antarmuka vHeader. vHeader kemudian menghapus cookie token yang tersimpan di browser. Setelah cookie berhasil dihapus, sistem mengarahkan Admin kembali ke halaman login CMS.

---

## 7. Sequence Diagram: Reset Password

```mermaid
sequenceDiagram
    actor Customer
    participant vForgotPassword
    participant vResetPassword
    participant cUser
    participant sUser
    participant DB
    participant Email

    Customer->>vForgotPassword: memasukkan email
    activate vForgotPassword
    vForgotPassword->>cUser: forgotPassword(email)
    activate cUser
    cUser->>sUser: forgotPassword(email)
    activate sUser
    sUser->>DB: findUser(email)
    activate DB
    DB-->>sUser: data user
    deactivate DB

    alt email tidak ditemukan
        sUser-->>cUser: email tidak terdaftar
        cUser-->>vForgotPassword: email tidak terdaftar
        vForgotPassword-->>Customer: pesan "Email tidak terdaftar"
    else email ditemukan
        sUser->>DB: storeResetToken(userId, token)
        activate DB
        DB-->>sUser: success store
        deactivate DB
        sUser->>Email: kirim email reset password
        activate Email
        Email-->>Customer: email dengan link reset
        deactivate Email
        sUser-->>cUser: success
        cUser-->>vForgotPassword: success
        vForgotPassword-->>Customer: pesan "Cek email Anda"
    end
    deactivate sUser
    deactivate cUser
    deactivate vForgotPassword

    Customer->>vResetPassword: klik link reset dan input password baru
    activate vResetPassword
    vResetPassword->>cUser: resetPassword(token, newPassword)
    activate cUser
    cUser->>sUser: resetPassword(token, newPassword)
    activate sUser
    sUser->>DB: findUserByResetToken(token)
    activate DB
    DB-->>sUser: data user
    deactivate DB

    alt token tidak valid
        sUser-->>cUser: token tidak valid
        cUser-->>vResetPassword: token tidak valid
        vResetPassword-->>Customer: pesan kesalahan
    else token valid
        sUser->>DB: updatePassword(userId, newPassword)
        activate DB
        DB-->>sUser: success update
        deactivate DB
        sUser-->>cUser: success reset
        cUser-->>vResetPassword: success reset
        vResetPassword-->>Customer: halaman login
    end
    deactivate sUser
    deactivate cUser
    deactivate vResetPassword
```

Gambar 3.59 merupakan sequence diagram dari reset password. Proses ini terdiri dari dua tahap. Tahap pertama dimulai ketika Customer menginisiasi tindakan dengan memasukkan email pada antarmuka vForgotPassword. vForgotPassword kemudian memanggil forgotPassword(email) ke cUser. Selanjutnya, cUser memanggil forgotPassword(email) pada sUser. Fungsi ini berinteraksi dengan DB melalui findUser(email). Apabila email tidak ditemukan, informasi ini diteruskan kembali ke Customer dengan pesan "Email tidak terdaftar". Apabila email ditemukan, sUser menyimpan token reset melalui storeResetToken(userId, token) dan mengirimkan email reset password melalui Email. Tahap kedua dimulai ketika Customer mengklik link reset dan memasukkan password baru pada antarmuka vResetPassword. vResetPassword memanggil resetPassword(token, newPassword) ke cUser. Selanjutnya, cUser memanggil resetPassword(token, newPassword) pada sUser. Fungsi ini berinteraksi dengan DB melalui findUserByResetToken(token). Apabila token tidak valid, pesan kesalahan ditampilkan kepada Customer. Apabila token valid, sUser memperbarui password melalui updatePassword(userId, newPassword). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vResetPassword. Sistem mengarahkan Customer ke halaman login.

---

## 8. Sequence Diagram: Melihat Daftar Produk

```mermaid
sequenceDiagram
    actor Customer
    participant vProductList
    participant cProduct
    participant sProduct
    participant DB

    Customer->>vProductList: membuka halaman daftar produk
    activate vProductList
    vProductList->>cProduct: getProducts(page, limit, filters)
    activate cProduct
    cProduct->>sProduct: getProducts(page, limit, filters)
    activate sProduct
    sProduct->>DB: getProducts(page, limit, filters)
    activate DB
    DB-->>sProduct: data produk
    deactivate DB
    sProduct-->>cProduct: data produk
    deactivate sProduct
    cProduct-->>vProductList: data produk
    deactivate cProduct
    vProductList-->>Customer: halaman daftar produk dengan gambar dan harga
    deactivate vProductList
```

Gambar 3.60 merupakan sequence diagram dari melihat daftar produk. Proses melihat daftar produk dimulai ketika Customer menginisiasi tindakan dengan membuka halaman daftar produk pada antarmuka vProductList. vProductList kemudian memanggil getProducts(page, limit, filters) ke cProduct. Selanjutnya, cProduct memanggil getProducts(page, limit, filters) pada sProduct. Fungsi ini berinteraksi dengan DB melalui getProducts(page, limit, filters). Setelah DB mengonfirmasi success fetch, informasi ini diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vProductList. Sistem menampilkan halaman daftar produk dengan gambar dan harga kepada Customer.

---

## 9. Sequence Diagram: Mencari Produk

```mermaid
sequenceDiagram
    actor Customer
    participant vProductList
    participant cProduct
    participant sProduct
    participant DB

    Customer->>vProductList: memasukkan kata kunci pencarian
    activate vProductList
    vProductList->>cProduct: searchProducts(keyword, filters)
    activate cProduct
    cProduct->>sProduct: searchProducts(keyword, filters)
    activate sProduct
    sProduct->>DB: searchProducts(keyword, filters)
    activate DB
    DB-->>sProduct: hasil pencarian
    deactivate DB

    alt produk ditemukan
        sProduct-->>cProduct: data produk
        cProduct-->>vProductList: data produk
        vProductList-->>Customer: halaman hasil pencarian
    else produk tidak ditemukan
        sProduct-->>cProduct: data kosong
        cProduct-->>vProductList: data kosong
        vProductList-->>Customer: pesan "Produk tidak ditemukan"
    end
    deactivate sProduct
    deactivate cProduct
    deactivate vProductList
```

Gambar 3.61 merupakan sequence diagram dari mencari produk. Proses mencari produk dimulai ketika Customer menginisiasi tindakan dengan memasukkan kata kunci pencarian pada antarmuka vProductList. vProductList kemudian memanggil searchProducts(keyword, filters) ke cProduct. Selanjutnya, cProduct memanggil searchProducts(keyword, filters) pada sProduct. Fungsi ini berinteraksi dengan DB melalui searchProducts(keyword, filters). Apabila produk ditemukan, data produk diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vProductList untuk ditampilkan kepada Customer. Apabila produk tidak ditemukan, sistem menampilkan pesan "Produk tidak ditemukan" kepada Customer.

---

## 10. Sequence Diagram: Melihat Detail Produk (REVISI)

```mermaid
sequenceDiagram
    actor Customer
    participant vProductDetail
    participant cProduct
    participant sProduct
    participant DB

    Customer->>vProductDetail: membuka halaman detail produk
    activate vProductDetail
    vProductDetail->>cProduct: getProductById(productId)
    activate cProduct
    cProduct->>sProduct: getProductById(productId)
    activate sProduct
    sProduct->>DB: query produk + kategori + brand + rating
    activate DB
    DB-->>sProduct: data produk lengkap
    deactivate DB
    sProduct-->>cProduct: data produk lengkap
    deactivate sProduct
    cProduct-->>vProductDetail: data produk lengkap
    deactivate cProduct

    vProductDetail->>cProduct: getFrequentlyBoughtTogether(productId)
    activate cProduct
    cProduct->>sProduct: getFrequentlyBoughtTogether(productId)
    activate sProduct
    sProduct->>DB: query produk sering dibeli bersamaan
    activate DB
    DB-->>sProduct: daftar produk rekomendasi
    deactivate DB
    sProduct-->>cProduct: daftar produk rekomendasi
    deactivate sProduct
    cProduct-->>vProductDetail: daftar produk rekomendasi
    deactivate cProduct
    vProductDetail-->>Customer: halaman detail + "Sering Dibeli Bersamaan"
    deactivate vProductDetail
```

Gambar 3.62 merupakan sequence diagram dari melihat detail produk. Customer membuka halaman detail produk pada antarmuka vProductDetail, yang memanggil getProductById(productId) ke cProduct lalu ke sProduct, dan berinteraksi dengan DB untuk mengambil data produk lengkap (kategori, brand, harga diskon/grosir, rating). **(Revisi)** Setelah itu vProductDetail juga memanggil getFrequentlyBoughtTogether(productId) untuk menampilkan rekomendasi produk **"Sering Dibeli Bersamaan"**. *(Revisi dari versi seminar: penambahan pengambilan data produk "Sering Dibeli Bersamaan".)*

---

## 11. Sequence Diagram: Melihat Rating & Review Produk

```mermaid
sequenceDiagram
    actor Customer
    participant vProductDetail
    participant cProduct
    participant sProduct
    participant DB

    Customer->>vProductDetail: melihat bagian ulasan produk
    activate vProductDetail
    vProductDetail->>cProduct: getProductRatings(productId, page)
    activate cProduct
    cProduct->>sProduct: getProductRatings(productId, page)
    activate sProduct
    sProduct->>DB: getProductRatings(productId, page)
    activate DB
    DB-->>sProduct: data rating dan review
    deactivate DB
    sProduct-->>cProduct: data rating dan review
    deactivate sProduct
    cProduct-->>vProductDetail: data rating dan review
    deactivate cProduct
    vProductDetail-->>Customer: daftar ulasan dengan bintang dan komentar
    deactivate vProductDetail
```

Gambar 3.63 merupakan sequence diagram dari melihat rating dan review produk. Proses melihat rating dan review dimulai ketika Customer menginisiasi tindakan dengan melihat bagian ulasan pada halaman detail produk melalui antarmuka vProductDetail. vProductDetail kemudian memanggil getProductRatings(productId, page) ke cProduct. Selanjutnya, cProduct memanggil getProductRatings(productId, page) pada sProduct. Fungsi ini berinteraksi dengan DB melalui getProductRatings(productId, page). Setelah DB mengonfirmasi success fetch, data rating dan review diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vProductDetail. Sistem menampilkan daftar ulasan dengan bintang penilaian dan komentar kepada Customer.

---

## 12. Sequence Diagram: Menambahkan Produk ke Keranjang

```mermaid
sequenceDiagram
    actor Customer
    participant vProductDetail
    participant cCart
    participant sCart
    participant DB

    Customer->>vProductDetail: klik tombol "Tambah ke Keranjang"
    activate vProductDetail
    vProductDetail->>cCart: addToCart(userId, productId, quantity)
    activate cCart
    cCart->>sCart: addToCart(userId, productId, quantity)
    activate sCart
    sCart->>DB: checkStock(productId)
    activate DB
    DB-->>sCart: data stok produk
    deactivate DB

    alt stok tidak cukup
        sCart-->>cCart: stok tidak mencukupi
        cCart-->>vProductDetail: stok tidak mencukupi
        vProductDetail-->>Customer: pesan "Stok tidak mencukupi"
    else stok tersedia
        sCart->>DB: addToCart(userId, productId, quantity)
        activate DB
        DB-->>sCart: success store
        deactivate DB
        sCart-->>cCart: success store
        cCart-->>vProductDetail: success store
        vProductDetail-->>Customer: pesan "Produk ditambahkan ke keranjang"
    end
    deactivate sCart
    deactivate cCart
    deactivate vProductDetail
```

Gambar 3.64 merupakan sequence diagram dari menambahkan produk ke keranjang. Proses menambahkan produk ke keranjang dimulai ketika Customer menginisiasi tindakan dengan mengklik tombol "Tambah ke Keranjang" pada antarmuka vProductDetail. vProductDetail kemudian memanggil addToCart(userId, productId, quantity) ke cCart. Selanjutnya, cCart memanggil addToCart(userId, productId, quantity) pada sCart. sCart berinteraksi dengan DB melalui checkStock(productId) untuk memeriksa ketersediaan stok. Apabila stok tidak mencukupi, informasi ini diteruskan kembali ke sCart, kemudian ke cCart, dan akhirnya ke Customer dengan pesan "Stok tidak mencukupi". Apabila stok tersedia, sCart menyimpan data keranjang melalui addToCart(userId, productId, quantity). Setelah DB mengonfirmasi success store, informasi diteruskan kembali ke sCart, kemudian ke cCart, dan akhirnya ke vProductDetail. Sistem menampilkan pesan "Produk ditambahkan ke keranjang" kepada Customer.

---

## 13. Sequence Diagram: Mengubah Jumlah Item Keranjang

```mermaid
sequenceDiagram
    actor Customer
    participant vCart
    participant cCart
    participant sCart
    participant DB

    Customer->>vCart: mengubah jumlah item
    activate vCart
    vCart->>cCart: updateCartItem(cartItemId, quantity)
    activate cCart
    cCart->>sCart: updateCartItem(cartItemId, quantity)
    activate sCart
    sCart->>DB: checkStock(productId)
    activate DB
    DB-->>sCart: data stok produk
    deactivate DB

    alt jumlah melebihi stok
        sCart-->>cCart: jumlah melebihi stok
        cCart-->>vCart: jumlah melebihi stok
        vCart-->>Customer: pesan "Jumlah melebihi stok"
    else jumlah valid
        sCart->>DB: updateCartItem(cartItemId, quantity)
        activate DB
        DB-->>sCart: success update
        deactivate DB
        sCart-->>cCart: success update
        cCart-->>vCart: success update
        vCart-->>Customer: tampilan keranjang diperbarui
    end
    deactivate sCart
    deactivate cCart
    deactivate vCart
```

Gambar 3.65 merupakan sequence diagram dari mengubah jumlah item keranjang. Proses mengubah jumlah item dimulai ketika Customer menginisiasi tindakan dengan mengubah kuantitas item pada antarmuka vCart. vCart kemudian memanggil updateCartItem(cartItemId, quantity) ke cCart. Selanjutnya, cCart memanggil updateCartItem(cartItemId, quantity) pada sCart. sCart berinteraksi dengan DB melalui checkStock(productId) untuk memeriksa stok terkini. Apabila jumlah melebihi stok, informasi ini diteruskan kembali ke sCart, kemudian ke cCart, dan akhirnya ke Customer dengan pesan "Jumlah melebihi stok". Apabila jumlah valid, sCart memperbarui data melalui updateCartItem(cartItemId, quantity). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sCart, kemudian ke cCart, dan akhirnya ke vCart. Sistem menampilkan jumlah dan total harga yang diperbarui kepada Customer.

---

## 14. Sequence Diagram: Menghapus Item dari Keranjang

```mermaid
sequenceDiagram
    actor Customer
    participant vCart
    participant cCart
    participant sCart
    participant DB

    Customer->>vCart: klik tombol hapus item
    activate vCart
    vCart->>cCart: removeCartItem(cartItemId, userId)
    activate cCart
    cCart->>sCart: removeCartItem(cartItemId, userId)
    activate sCart
    sCart->>DB: removeCartItem(cartItemId, userId)
    activate DB
    DB-->>sCart: success delete
    deactivate DB
    sCart-->>cCart: success delete
    deactivate sCart
    cCart-->>vCart: success delete
    deactivate cCart
    vCart-->>Customer: tampilan keranjang diperbarui
    deactivate vCart
```

Gambar 3.66 merupakan sequence diagram dari menghapus item dari keranjang. Proses menghapus item dimulai ketika Customer menginisiasi tindakan dengan mengklik tombol hapus item pada antarmuka vCart. vCart kemudian memanggil removeCartItem(cartItemId, userId) ke cCart. Selanjutnya, cCart memanggil removeCartItem(cartItemId, userId) pada sCart. Fungsi ini berinteraksi dengan DB melalui removeCartItem(cartItemId, userId). Setelah DB mengonfirmasi success delete, informasi ini diteruskan kembali ke sCart, kemudian ke cCart, dan akhirnya ke vCart. Sistem memperbarui tampilan keranjang kepada Customer.

---

## 15. Sequence Diagram: Checkout & Membuat Pesanan (REVISI)

```mermaid
sequenceDiagram
    actor Customer
    participant vCart
    participant cOrder
    participant sOrder
    participant DB

    Customer->>vCart: memilih tipe pesanan, poin, metode bayar, checkout
    activate vCart
    vCart->>cOrder: createOrder(userId, orderData)
    activate cOrder
    cOrder->>sOrder: createOrder(userId, orderData)
    activate sOrder
    sOrder->>DB: getCartItems(userId)
    activate DB
    DB-->>sOrder: data item keranjang
    deactivate DB

    alt keranjang kosong
        sOrder-->>cOrder: keranjang kosong
        cOrder-->>vCart: keranjang kosong
        vCart-->>Customer: pesan "Keranjang kosong"
    else keranjang tidak kosong
        opt tipe pesanan delivery
            sOrder->>sOrder: hitung jarak dan validasi radius dan minimum pembelian
        end
        sOrder->>sOrder: hitung harga (product pricing utility)
        opt customer menukar poin
            sOrder->>DB: getUserPoints(userId)
            activate DB
            DB-->>sOrder: saldo poin
            deactivate DB
            sOrder->>sOrder: batasi poin = min(diminta, saldo, 50% subtotal)
        end
        opt berhak diskon pelanggan baru
            sOrder->>sOrder: terapkan diskon pembelian pertama
        end
        sOrder->>DB: storeOrder(orderData + diskon + poin)
        activate DB
        DB-->>sOrder: success store
        deactivate DB
        loop setiap item di keranjang
            sOrder->>DB: storeOrderItem(orderId, item) + kurangi stok
            activate DB
            DB-->>sOrder: success store
            deactivate DB
        end
        opt ada poin yang ditukar
            sOrder->>DB: kurangi saldo poin + catat riwayat poin
            activate DB
            DB-->>sOrder: success
            deactivate DB
        end
        sOrder->>DB: clearCart(userId)
        activate DB
        DB-->>sOrder: success delete
        deactivate DB
        sOrder-->>cOrder: data pesanan
        cOrder-->>vCart: success store
        vCart-->>Customer: halaman detail pesanan
    end
    deactivate sOrder
    deactivate cOrder
    deactivate vCart
```

Gambar 3.67 merupakan sequence diagram dari checkout dan membuat pesanan. Customer memilih tipe pesanan, (opsional) poin, metode pembayaran, dan checkout pada vCart, yang memanggil createOrder ke cOrder lalu sOrder. sOrder mengambil item keranjang; apabila kosong dikembalikan pesan "Keranjang kosong". **(Revisi)** Apabila tidak kosong, sOrder memvalidasi jarak/minimum pembelian (delivery), menghitung harga, lalu **menukar poin** (dibatasi minimum dari jumlah diminta, saldo, dan **50% subtotal**) dan menerapkan **diskon pelanggan baru** bila berhak. sOrder menyimpan pesanan beserta item (sekaligus mengurangi stok), **mengurangi saldo poin dan mencatat riwayat poin** bila ada poin ditukar, lalu mengosongkan keranjang dan mengarahkan Customer ke halaman detail pesanan. *(Revisi dari versi seminar: penambahan penukaran Poin dan diskon pelanggan baru.)*

---

## 16. Sequence Diagram: Melihat Daftar Pesanan (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrders
    participant cOrder
    participant sOrder
    participant DB

    Customer->>vOrders: membuka halaman riwayat pesanan
    activate vOrders
    vOrders->>cOrder: getOrdersByUser(userId)
    activate cOrder
    cOrder->>sOrder: getOrdersByUser(userId)
    activate sOrder
    sOrder->>DB: getOrdersByUser(userId)
    activate DB
    DB-->>sOrder: data pesanan
    deactivate DB
    sOrder-->>cOrder: data pesanan
    deactivate sOrder
    cOrder-->>vOrders: data pesanan
    deactivate cOrder
    vOrders-->>Customer: halaman daftar pesanan dengan status terkini
    deactivate vOrders
```

Gambar 3.68 merupakan sequence diagram dari melihat daftar pesanan oleh Customer. Proses melihat daftar pesanan dimulai ketika Customer menginisiasi tindakan dengan membuka halaman riwayat pesanan pada antarmuka vOrders. vOrders kemudian memanggil getOrdersByUser(userId) ke cOrder. Selanjutnya, cOrder memanggil getOrdersByUser(userId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrdersByUser(userId). Setelah DB mengonfirmasi success fetch, data pesanan diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrders. Sistem menampilkan daftar pesanan dengan status terkini kepada Customer.

---

## 17. Sequence Diagram: Melihat Detail Pesanan (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderDetail
    participant cOrder
    participant sOrder
    participant DB

    Customer->>vOrderDetail: memilih pesanan untuk melihat detail
    activate vOrderDetail
    vOrderDetail->>cOrder: getOrderById(orderId, userId)
    activate cOrder
    cOrder->>sOrder: getOrderById(orderId, userId)
    activate sOrder
    sOrder->>DB: getOrderById(orderId, userId)
    activate DB
    DB-->>sOrder: data pesanan
    deactivate DB

    alt pesanan tidak ditemukan
        sOrder-->>cOrder: pesanan tidak ditemukan
        cOrder-->>vOrderDetail: pesanan tidak ditemukan
        vOrderDetail-->>Customer: halaman 404
    else pesanan ditemukan
        sOrder-->>cOrder: data pesanan lengkap
        cOrder-->>vOrderDetail: data pesanan lengkap
        vOrderDetail-->>Customer: halaman detail pesanan
    end
    deactivate sOrder
    deactivate cOrder
    deactivate vOrderDetail
```

Gambar 3.69 merupakan sequence diagram dari melihat detail pesanan oleh Customer. Proses melihat detail pesanan dimulai ketika Customer menginisiasi tindakan dengan memilih salah satu pesanan pada antarmuka vOrderDetail. vOrderDetail kemudian memanggil getOrderById(orderId, userId) ke cOrder. Selanjutnya, cOrder memanggil getOrderById(orderId, userId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrderById(orderId, userId). Apabila pesanan tidak ditemukan, informasi ini diteruskan kembali ke Customer dengan halaman 404. Apabila pesanan ditemukan, data pesanan lengkap diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderDetail. Sistem menampilkan detail pesanan, item, status, dan informasi pembayaran kepada Customer.

---

## 18. Sequence Diagram: Membatalkan Pesanan (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderDetail
    participant cOrder
    participant sOrder
    participant DB

    Customer->>vOrderDetail: klik tombol "Batalkan Pesanan"
    activate vOrderDetail
    vOrderDetail->>cOrder: cancelOrder(orderId, userId)
    activate cOrder
    cOrder->>sOrder: cancelOrder(orderId, userId)
    activate sOrder
    sOrder->>DB: getOrderById(orderId, userId)
    activate DB
    DB-->>sOrder: data pesanan
    deactivate DB

    alt status bukan PENDING
        sOrder-->>cOrder: pesanan tidak dapat dibatalkan
        cOrder-->>vOrderDetail: pesanan tidak dapat dibatalkan
        vOrderDetail-->>Customer: pesan "Pesanan tidak dapat dibatalkan"
    else status PENDING
        sOrder->>DB: cancelOrder(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>DB: restoreStock(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder-->>cOrder: success cancel
        cOrder-->>vOrderDetail: success cancel
        vOrderDetail-->>Customer: status pesanan diperbarui menjadi CANCELLED
    end
    deactivate sOrder
    deactivate cOrder
    deactivate vOrderDetail
```

Gambar 3.70 merupakan sequence diagram dari membatalkan pesanan oleh Customer. Proses membatalkan pesanan dimulai ketika Customer menginisiasi tindakan dengan mengklik tombol "Batalkan Pesanan" pada antarmuka vOrderDetail. vOrderDetail kemudian memanggil cancelOrder(orderId, userId) ke cOrder. Selanjutnya, cOrder memanggil cancelOrder(orderId, userId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrderById(orderId, userId) untuk mengambil data pesanan. Apabila status pesanan bukan PENDING, informasi ini diteruskan kembali ke Customer dengan pesan "Pesanan tidak dapat dibatalkan". Apabila status PENDING, sOrder membatalkan pesanan melalui cancelOrder(orderId) dan mengembalikan stok melalui restoreStock(orderId). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderDetail. Sistem menampilkan status pesanan yang diperbarui menjadi CANCELLED kepada Customer.

---

## 19. Sequence Diagram: Pembayaran Transfer Bank / QRIS (REVISI)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderDetail
    participant cOrder
    participant sOrder
    participant cPayment
    participant sPayment
    participant Cloudinary
    participant DB

    opt customer mengganti metode pembayaran
        Customer->>vOrderDetail: memilih metode pembayaran lain
        activate vOrderDetail
        vOrderDetail->>cOrder: updatePaymentMethod(orderId, paymentMethod)
        activate cOrder
        cOrder->>sOrder: updatePaymentMethod(userId, orderId, body)
        activate sOrder
        sOrder->>DB: cek paymentMethodUpdateCount dan waktu (maks 3x per pesanan, jeda 5 menit antar penggantian)
        activate DB
        DB-->>sOrder: jumlah dan waktu update terakhir
        deactivate DB
        alt melebihi batas
            sOrder-->>cOrder: tolak (harus menunggu)
            cOrder-->>vOrderDetail: pesan batas tercapai
            vOrderDetail-->>Customer: pesan tunggu / batas tercapai
        else diizinkan
            sOrder->>DB: update metode pembayaran + increment counter
            activate DB
            DB-->>sOrder: success
            deactivate DB
            sOrder-->>cOrder: metode diperbarui
            cOrder-->>vOrderDetail: success
            vOrderDetail-->>Customer: instruksi pembayaran diperbarui
        end
        deactivate sOrder
        deactivate cOrder
        deactivate vOrderDetail
    end

    Customer->>vOrderDetail: mengunggah foto bukti pembayaran
    activate vOrderDetail
    vOrderDetail->>cPayment: uploadPaymentProof(orderId, file)
    activate cPayment
    cPayment->>sPayment: uploadPaymentProof(orderId, file)
    activate sPayment
    sPayment->>Cloudinary: uploadImage(file)
    activate Cloudinary
    Cloudinary-->>sPayment: url gambar bukti
    deactivate Cloudinary
    sPayment->>DB: storePaymentProof(orderId, url), status PENDING
    activate DB
    DB-->>sPayment: success store
    deactivate DB
    sPayment-->>cPayment: success store
    deactivate sPayment
    cPayment-->>vOrderDetail: success store
    deactivate cPayment
    vOrderDetail-->>Customer: pesan "Menunggu verifikasi admin"
    deactivate vOrderDetail
```

Gambar 3.71 merupakan sequence diagram dari pembayaran transfer bank atau QRIS. **(Revisi)** Sebelum mengunggah bukti, Customer dapat **mengganti metode pembayaran** melalui updatePaymentMethod ke cOrder lalu sOrder; sOrder memeriksa batas penggantian (**maksimal 3 kali per pesanan, dengan jeda 5 menit antar penggantian**) sebelum memperbarui metode. Selanjutnya Customer mengunggah bukti pembayaran melalui uploadPaymentProof ke cPayment lalu sPayment; sPayment mengunggah gambar ke Cloudinary, menyimpan bukti dengan status PENDING, dan sistem menampilkan pesan "Menunggu verifikasi admin". *(Revisi dari versi seminar: penambahan alur ganti metode pembayaran dengan batas 3 kali per pesanan dan jeda 5 menit antar penggantian.)*

---

## 20. Sequence Diagram: Verifikasi Pembayaran (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant cPayment
    participant sPayment
    participant DB
    participant Email

    Admin->>vOrderList: membuka daftar pembayaran pending
    activate vOrderList
    vOrderList->>cPayment: getPendingPayments()
    activate cPayment
    cPayment->>sPayment: getPendingPayments()
    activate sPayment
    sPayment->>DB: getPendingPayments()
    activate DB
    DB-->>sPayment: data pembayaran pending
    deactivate DB
    sPayment-->>cPayment: data pembayaran pending
    deactivate sPayment
    cPayment-->>vOrderList: data pembayaran pending
    deactivate cPayment

    Admin->>vOrderList: melihat bukti dan memilih aksi

    alt admin memverifikasi pembayaran
        vOrderList->>cPayment: verifyPayment(paymentId)
        activate cPayment
        cPayment->>sPayment: verifyPayment(paymentId)
        activate sPayment
        sPayment->>DB: verifyPayment(paymentId)
        activate DB
        DB-->>sPayment: success update
        deactivate DB
        sPayment->>Email: kirim email konfirmasi ke Customer
        activate Email
        Email-->>sPayment: success
        deactivate Email
        sPayment-->>cPayment: success update
        deactivate sPayment
        cPayment-->>vOrderList: success update
        deactivate cPayment
        vOrderList-->>Admin: pesan "Pembayaran diverifikasi"
    else admin menolak pembayaran
        vOrderList->>cPayment: rejectPayment(paymentId)
        activate cPayment
        cPayment->>sPayment: rejectPayment(paymentId)
        activate sPayment
        sPayment->>DB: rejectPayment(paymentId)
        activate DB
        DB-->>sPayment: success update
        deactivate DB
        sPayment->>Email: kirim email penolakan ke Customer
        activate Email
        Email-->>sPayment: success
        deactivate Email
        sPayment-->>cPayment: success update
        deactivate sPayment
        cPayment-->>vOrderList: success update
        deactivate cPayment
        vOrderList-->>Admin: pesan "Pembayaran ditolak"
    end
    deactivate vOrderList
```

Gambar 3.72 merupakan sequence diagram dari verifikasi pembayaran oleh Admin. Proses verifikasi pembayaran dimulai ketika Admin menginisiasi tindakan dengan membuka daftar pembayaran pending pada antarmuka vOrderList. vOrderList kemudian memanggil getPendingPayments() ke cPayment. Selanjutnya, cPayment memanggil getPendingPayments() pada sPayment. Fungsi ini berinteraksi dengan DB melalui getPendingPayments(). Setelah DB mengonfirmasi success fetch, data pembayaran pending ditampilkan kepada Admin. Admin kemudian melihat bukti pembayaran dan memilih aksi. Apabila Admin memverifikasi pembayaran, vOrderList memanggil verifyPayment(paymentId) ke cPayment. sPayment memperbarui status melalui verifyPayment(paymentId) dan mengirimkan email konfirmasi ke Customer melalui Email. Apabila Admin menolak pembayaran, vOrderList memanggil rejectPayment(paymentId) ke cPayment. sPayment memperbarui status melalui rejectPayment(paymentId) dan mengirimkan email penolakan. Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sPayment, kemudian ke cPayment, dan akhirnya ke vOrderList. Sistem menampilkan notifikasi berhasil kepada Admin.

---

## 21. Sequence Diagram: Melihat Status Pesanan (Customer)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderDetail
    participant cOrder
    participant sOrder
    participant DB

    Customer->>vOrderDetail: membuka detail pesanan untuk melihat status
    activate vOrderDetail
    vOrderDetail->>cOrder: getOrderById(orderId, userId)
    activate cOrder
    cOrder->>sOrder: getOrderById(orderId, userId)
    activate sOrder
    sOrder->>DB: getOrderById(orderId, userId)
    activate DB
    DB-->>sOrder: data pesanan dan riwayat status
    deactivate DB
    sOrder-->>cOrder: data pesanan dan riwayat status
    deactivate sOrder
    cOrder-->>vOrderDetail: data pesanan dan riwayat status
    deactivate cOrder
    vOrderDetail-->>Customer: timeline status pesanan
    deactivate vOrderDetail
```

Gambar 3.73 merupakan sequence diagram dari melihat status pesanan oleh Customer. Proses melihat status pesanan dimulai ketika Customer menginisiasi tindakan dengan membuka detail pesanan pada antarmuka vOrderDetail. vOrderDetail kemudian memanggil getOrderById(orderId, userId) ke cOrder. Selanjutnya, cOrder memanggil getOrderById(orderId, userId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrderById(orderId, userId). Setelah DB mengonfirmasi success fetch, data pesanan beserta riwayat status diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderDetail. Sistem menampilkan timeline status pesanan secara kronologis kepada Customer.

---

## 22. Sequence Diagram: Memproses & Mengirim Pesanan (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant cOrder
    participant sOrder
    participant DB
    participant Email

    Admin->>vOrderList: membuka pesanan dengan status PAID
    activate vOrderList
    vOrderList->>cOrder: getOrdersByStatus(PAID)
    activate cOrder
    cOrder->>sOrder: getOrdersByStatus(PAID)
    activate sOrder
    sOrder->>DB: getOrdersByStatus(PAID)
    activate DB
    DB-->>sOrder: data pesanan
    deactivate DB
    sOrder-->>cOrder: data pesanan
    deactivate sOrder
    cOrder-->>vOrderList: data pesanan
    deactivate cOrder

    Admin->>vOrderList: klik "Proses Pesanan"
    vOrderList->>cOrder: markAsProcessing(orderId)
    activate cOrder
    cOrder->>sOrder: markAsProcessing(orderId)
    activate sOrder
    sOrder->>DB: markAsProcessing(orderId)
    activate DB
    DB-->>sOrder: success update
    deactivate DB
    sOrder->>Email: kirim notifikasi ke Customer
    activate Email
    Email-->>sOrder: success
    deactivate Email
    sOrder-->>cOrder: success update
    deactivate sOrder
    cOrder-->>vOrderList: success update
    deactivate cOrder

    Admin->>vOrderList: memilih tipe pengiriman dan klik "Kirim"
    alt tipe DELIVERY
        vOrderList->>cOrder: markAsOnDelivery(orderId)
        activate cOrder
        cOrder->>sOrder: markAsOnDelivery(orderId)
        activate sOrder
        sOrder->>DB: markAsOnDelivery(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>Email: kirim notifikasi ke Customer
        activate Email
        Email-->>sOrder: success
        deactivate Email
        sOrder-->>cOrder: success update
        deactivate sOrder
        cOrder-->>vOrderList: success update
        deactivate cOrder
        vOrderList-->>Admin: notifikasi berhasil
    else tipe PICKUP
        vOrderList->>cOrder: markAsReadyForPickup(orderId)
        activate cOrder
        cOrder->>sOrder: markAsReadyForPickup(orderId)
        activate sOrder
        sOrder->>DB: markAsReadyForPickup(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>Email: kirim notifikasi ke Customer
        activate Email
        Email-->>sOrder: success
        deactivate Email
        sOrder-->>cOrder: success update
        deactivate sOrder
        cOrder-->>vOrderList: success update
        deactivate cOrder
        vOrderList-->>Admin: notifikasi berhasil
    end
    deactivate vOrderList
```

Gambar 3.74 merupakan sequence diagram dari memproses dan mengirim pesanan oleh Admin. Proses ini dimulai ketika Admin menginisiasi tindakan dengan membuka daftar pesanan berstatus PAID pada antarmuka vOrderList. vOrderList memanggil getOrdersByStatus(PAID) ke cOrder untuk mengambil data pesanan. Ketika Admin mengklik "Proses Pesanan", vOrderList memanggil markAsProcessing(orderId) ke cOrder. Selanjutnya, cOrder memanggil markAsProcessing(orderId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui markAsProcessing(orderId). Setelah DB mengonfirmasi success update, sOrder mengirim notifikasi ke Customer melalui Email. Selanjutnya Admin memilih tipe pengiriman; untuk DELIVERY, vOrderList memanggil markAsOnDelivery(orderId), dan untuk PICKUP, memanggil markAsReadyForPickup(orderId). Setiap perubahan status disimpan di DB dan Customer mendapatkan notifikasi email. Informasi diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderList. Sistem menampilkan notifikasi berhasil kepada Admin.

---

## 23. Sequence Diagram: Menandai Terkirim & Menyelesaikan (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant cOrder
    participant sOrder
    participant DB
    participant Email

    Admin->>vOrderList: membuka pesanan ON_DELIVERY atau READY_FOR_PICKUP
    activate vOrderList

    alt pesanan ON_DELIVERY
        Admin->>vOrderList: klik "Tandai Terkirim"
        vOrderList->>cOrder: markAsDelivered(orderId)
        activate cOrder
        cOrder->>sOrder: markAsDelivered(orderId)
        activate sOrder
        sOrder->>DB: markAsDelivered(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>Email: kirim notifikasi ke Customer
        activate Email
        Email-->>sOrder: success
        deactivate Email
        sOrder-->>cOrder: success update
        deactivate sOrder
        cOrder-->>vOrderList: success update
        deactivate cOrder

        Admin->>vOrderList: klik "Selesaikan Pesanan"
        vOrderList->>cOrder: markAsDone(orderId)
        activate cOrder
        cOrder->>sOrder: markAsDone(orderId)
        activate sOrder
        sOrder->>DB: markAsDone(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>Email: kirim notifikasi ke Customer
        activate Email
        Email-->>sOrder: success
        deactivate Email
        sOrder-->>cOrder: success update
        deactivate sOrder
        cOrder-->>vOrderList: success update
        deactivate cOrder
        vOrderList-->>Admin: notifikasi berhasil
    else pesanan READY_FOR_PICKUP
        Admin->>vOrderList: klik "Selesaikan Pesanan"
        vOrderList->>cOrder: markAsDone(orderId)
        activate cOrder
        cOrder->>sOrder: markAsDone(orderId)
        activate sOrder
        sOrder->>DB: markAsDone(orderId)
        activate DB
        DB-->>sOrder: success update
        deactivate DB
        sOrder->>Email: kirim notifikasi ke Customer
        activate Email
        Email-->>sOrder: success
        deactivate Email
        sOrder-->>cOrder: success update
        deactivate sOrder
        cOrder-->>vOrderList: success update
        deactivate cOrder
        vOrderList-->>Admin: notifikasi berhasil
    end
    deactivate vOrderList
```

Gambar 3.75 merupakan sequence diagram dari menandai terkirim dan menyelesaikan pesanan oleh Admin. Proses ini dimulai ketika Admin menginisiasi tindakan pada pesanan berstatus ON_DELIVERY atau READY_FOR_PICKUP pada antarmuka vOrderList. Untuk pesanan DELIVERY, Admin mengklik "Tandai Terkirim" dan vOrderList memanggil markAsDelivered(orderId) ke cOrder. Selanjutnya, cOrder memanggil markAsDelivered(orderId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui markAsDelivered(orderId). Kemudian Admin mengklik "Selesaikan Pesanan" dan vOrderList memanggil markAsDone(orderId) yang mengubah status menjadi COMPLETED. Untuk pesanan PICKUP, Admin langsung mengklik "Selesaikan Pesanan" melalui markAsDone(orderId). Setiap perubahan status, sOrder mengirim notifikasi ke Customer melalui Email. Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderList. Sistem menampilkan notifikasi berhasil kepada Admin.

---

## 24. Sequence Diagram: Melihat Profil Akun

```mermaid
sequenceDiagram
    actor Customer
    participant vProfile
    participant cUser
    participant sUser
    participant DB

    Customer->>vProfile: membuka halaman profil
    activate vProfile
    vProfile->>cUser: getProfile(userId)
    activate cUser
    cUser->>sUser: getProfile(userId)
    activate sUser
    sUser->>DB: getProfile(userId)
    activate DB
    DB-->>sUser: data profil pengguna
    deactivate DB
    sUser-->>cUser: data profil pengguna
    deactivate sUser
    cUser-->>vProfile: data profil pengguna
    deactivate cUser
    vProfile-->>Customer: halaman profil pengguna
    deactivate vProfile
```

Gambar 3.76 merupakan sequence diagram dari melihat profil akun. Proses melihat profil dimulai ketika Customer menginisiasi tindakan dengan membuka halaman profil pada antarmuka vProfile. vProfile kemudian memanggil getProfile(userId) ke cUser. Selanjutnya, cUser memanggil getProfile(userId) pada sUser. Fungsi ini berinteraksi dengan DB melalui getProfile(userId). Setelah DB mengonfirmasi success fetch, data profil pengguna diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vProfile. Sistem menampilkan informasi profil termasuk nama, email, dan foto kepada Customer.

---

## 25. Sequence Diagram: Mengedit Profil

```mermaid
sequenceDiagram
    actor Customer
    participant vProfile
    participant cUser
    participant sUser
    participant Cloudinary
    participant DB

    Customer->>vProfile: mengubah data profil dan/atau foto
    activate vProfile
    vProfile->>cUser: updateProfile(userId, data, file)
    activate cUser
    cUser->>sUser: updateProfile(userId, data, file)
    activate sUser

    alt ada upload foto baru
        sUser->>Cloudinary: uploadImage(file)
        activate Cloudinary
        Cloudinary-->>sUser: url foto baru
        deactivate Cloudinary
    end

    sUser->>DB: updateProfile(userId, data)
    activate DB
    DB-->>sUser: success update
    deactivate DB
    sUser-->>cUser: success update
    deactivate sUser
    cUser-->>vProfile: success update
    deactivate cUser
    vProfile-->>Customer: halaman profil yang diperbarui
    deactivate vProfile
```

Gambar 3.77 merupakan sequence diagram dari mengedit profil. Proses mengedit profil dimulai ketika Customer menginisiasi tindakan dengan mengubah data profil dan/atau foto pada antarmuka vProfile. vProfile kemudian memanggil updateProfile(userId, data, file) ke cUser. Selanjutnya, cUser memanggil updateProfile(userId, data, file) pada sUser. Apabila terdapat foto baru, sUser mengunggah gambar ke Cloudinary melalui uploadImage(file) dan menerima url foto baru. Kemudian sUser memperbarui data profil melalui updateProfile(userId, data). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vProfile. Sistem menampilkan data profil yang diperbarui kepada Customer.

---

## 26. Sequence Diagram: Mengganti Password

```mermaid
sequenceDiagram
    actor Customer
    participant vPasswordSection
    participant cUser
    participant sUser
    participant DB

    Customer->>vPasswordSection: memasukkan password lama dan password baru
    activate vPasswordSection
    vPasswordSection->>cUser: changePassword(userId, oldPassword, newPassword)
    activate cUser
    cUser->>sUser: changePassword(userId, oldPassword, newPassword)
    activate sUser
    sUser->>DB: getUser(userId)
    activate DB
    DB-->>sUser: data user
    deactivate DB

    alt password lama salah
        sUser-->>cUser: password lama tidak sesuai
        cUser-->>vPasswordSection: password lama tidak sesuai
        vPasswordSection-->>Customer: pesan "Password lama tidak sesuai"
    else password lama benar
        sUser->>DB: updatePassword(userId, newPassword)
        activate DB
        DB-->>sUser: success update
        deactivate DB
        sUser-->>cUser: success update
        cUser-->>vPasswordSection: success update
        vPasswordSection-->>Customer: pesan "Password berhasil diperbarui"
    end
    deactivate sUser
    deactivate cUser
    deactivate vPasswordSection
```

Gambar 3.78 merupakan sequence diagram dari mengganti password. Proses mengganti password dimulai ketika Customer menginisiasi tindakan dengan memasukkan password lama dan password baru pada antarmuka vPasswordSection. vPasswordSection kemudian memanggil changePassword(userId, oldPassword, newPassword) ke cUser. Selanjutnya, cUser memanggil changePassword(userId, oldPassword, newPassword) pada sUser. Fungsi ini berinteraksi dengan DB melalui getUser(userId) untuk mengambil data user. Apabila password lama salah, informasi ini diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke Customer dengan pesan "Password lama tidak sesuai". Apabila password lama benar, sUser memperbarui password melalui updatePassword(userId, newPassword). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vPasswordSection. Sistem menampilkan pesan "Password berhasil diperbarui" kepada Customer.

---

## 27. Sequence Diagram: Melihat Daftar Alamat

```mermaid
sequenceDiagram
    actor Customer
    participant vProfile
    participant cUser
    participant sUser
    participant DB

    Customer->>vProfile: membuka tab alamat pada halaman profil
    activate vProfile
    vProfile->>cUser: getUserAddresses(userId)
    activate cUser
    cUser->>sUser: getUserAddresses(userId)
    activate sUser
    sUser->>DB: getUserAddresses(userId)
    activate DB
    DB-->>sUser: data alamat
    deactivate DB
    sUser-->>cUser: data alamat
    deactivate sUser
    cUser-->>vProfile: data alamat
    deactivate cUser
    vProfile-->>Customer: daftar alamat tersimpan
    deactivate vProfile
```

Gambar 3.79 merupakan sequence diagram dari melihat daftar alamat. Proses melihat daftar alamat dimulai ketika Customer menginisiasi tindakan dengan membuka tab alamat pada halaman profil melalui antarmuka vProfile. vProfile kemudian memanggil getUserAddresses(userId) ke cUser. Selanjutnya, cUser memanggil getUserAddresses(userId) pada sUser. Fungsi ini berinteraksi dengan DB melalui getUserAddresses(userId). Setelah DB mengonfirmasi success fetch, data alamat diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vProfile. Sistem menampilkan daftar alamat tersimpan kepada Customer.

---

## 28. Sequence Diagram: Mengelola Alamat

```mermaid
sequenceDiagram
    actor Customer
    participant vAddressFormModal
    participant cUser
    participant sUser
    participant DB

    alt tambah alamat baru
        Customer->>vAddressFormModal: mengisi form alamat baru
        activate vAddressFormModal
        vAddressFormModal->>cUser: createAddress(userId, addressData)
        activate cUser
        cUser->>sUser: createAddress(userId, addressData)
        activate sUser
        sUser->>DB: storeAddress(userId, addressData)
        activate DB
        DB-->>sUser: success store
        deactivate DB
        sUser-->>cUser: success store
        deactivate sUser
        cUser-->>vAddressFormModal: success store
        deactivate cUser
        vAddressFormModal-->>Customer: pesan berhasil dan tutup modal
        deactivate vAddressFormModal
    else edit alamat
        Customer->>vAddressFormModal: mengubah data alamat
        activate vAddressFormModal
        vAddressFormModal->>cUser: updateAddress(addressId, userId, data)
        activate cUser
        cUser->>sUser: updateAddress(addressId, userId, data)
        activate sUser
        sUser->>DB: updateAddress(addressId, userId, data)
        activate DB
        DB-->>sUser: success update
        deactivate DB
        sUser-->>cUser: success update
        deactivate sUser
        cUser-->>vAddressFormModal: success update
        deactivate cUser
        vAddressFormModal-->>Customer: pesan berhasil dan tutup modal
        deactivate vAddressFormModal
    else hapus alamat
        Customer->>vAddressFormModal: klik tombol hapus alamat
        activate vAddressFormModal
        vAddressFormModal->>cUser: deleteAddress(addressId, userId)
        activate cUser
        cUser->>sUser: deleteAddress(addressId, userId)
        activate sUser
        sUser->>DB: deleteAddress(addressId, userId)
        activate DB
        DB-->>sUser: success delete
        deactivate DB
        sUser-->>cUser: success delete
        deactivate sUser
        cUser-->>vAddressFormModal: success delete
        deactivate cUser
        vAddressFormModal-->>Customer: daftar alamat diperbarui
        deactivate vAddressFormModal
    end
```

Gambar 3.80 merupakan sequence diagram dari mengelola alamat. Proses ini mencakup tiga sub-proses yang dimulai dari antarmuka vAddressFormModal. Pada penambahan alamat, Customer mengisi form alamat baru. vAddressFormModal kemudian memanggil createAddress(userId, addressData) ke cUser. Selanjutnya, cUser memanggil createAddress(userId, addressData) pada sUser. Fungsi ini berinteraksi dengan DB melalui storeAddress(userId, addressData). Setelah DB mengonfirmasi success store, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vAddressFormModal. Pada pengeditan, vAddressFormModal memanggil updateAddress(addressId, userId, data) ke cUser, dan sUser memperbarui data melalui updateAddress(addressId, userId, data). Pada penghapusan, vAddressFormModal memanggil deleteAddress(addressId, userId) ke cUser, dan sUser menghapus data melalui deleteAddress(addressId, userId). Setelah setiap operasi berhasil, sistem menampilkan pesan berhasil dan memperbarui daftar alamat kepada Customer.

---

## 29. Sequence Diagram: Memberi Rating & Review (REVISI)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderReviews
    participant vReviewModal
    participant cProduct
    participant sProduct
    participant DB

    Customer->>vOrderReviews: membuka tab ulasan pada detail pesanan
    activate vOrderReviews
    vOrderReviews->>cProduct: getOrderItems(orderId)
    activate cProduct
    cProduct->>sProduct: getOrderItems(orderId)
    activate sProduct
    sProduct->>DB: getOrderItems(orderId)
    activate DB
    DB-->>sProduct: data item pesanan dengan status review
    deactivate DB
    sProduct-->>cProduct: data item pesanan
    deactivate sProduct
    cProduct-->>vOrderReviews: data item pesanan
    deactivate cProduct

    Customer->>vOrderReviews: klik "Beri Ulasan" pada produk
    vOrderReviews-->>vReviewModal: buka modal ulasan
    deactivate vOrderReviews
    activate vReviewModal
    Customer->>vReviewModal: memilih bintang, menulis komentar, pilih publik/anonim

    vReviewModal->>cProduct: addRating(productId, orderItemId, rating, comment, isPublic)
    activate cProduct
    cProduct->>sProduct: addRating(userId, data)
    activate sProduct
    sProduct->>DB: checkReviewed(orderItemId)
    activate DB
    DB-->>sProduct: status review
    deactivate DB

    alt sudah direview
        sProduct-->>cProduct: sudah memberikan ulasan
        cProduct-->>vReviewModal: sudah memberikan ulasan
        vReviewModal-->>Customer: pesan "Sudah memberikan ulasan"
    else belum direview
        sProduct->>DB: simpan ulasan (isPublic) + set isReviewed
        activate DB
        DB-->>sProduct: success store
        deactivate DB
        sProduct->>DB: hitung ulang rata-rata dan jumlah rating produk
        activate DB
        DB-->>sProduct: success update
        deactivate DB
        alt rating terisi DAN komentar minimal 10 karakter DAN item belum dapat poin
            sProduct->>DB: tambah poin (1% nilai item) + catat riwayat poin
            activate DB
            DB-->>sProduct: success
            deactivate DB
            sProduct-->>cProduct: ulasan tersimpan + poin diperoleh
        else tidak berhak poin
            sProduct-->>cProduct: ulasan tersimpan (tanpa poin)
        end
        cProduct-->>vReviewModal: success store
        vReviewModal-->>Customer: notifikasi berhasil + info poin
    end
    deactivate sProduct
    deactivate cProduct
    deactivate vReviewModal
```

Gambar 3.81 merupakan sequence diagram dari memberi rating dan review. Customer membuka tab ulasan pada detail pesanan; vOrderReviews memanggil getOrderItems untuk mengambil item pesanan beserta status review. Customer memilih produk yang belum diulas dan membuka vReviewModal. **(Revisi)** Customer mengisi bintang, komentar, serta memilih **tampil publik atau anonim**, lalu vReviewModal memanggil addRating (menyertakan **isPublic**) ke cProduct lalu sProduct. sProduct memeriksa status review; bila belum, menyimpan ulasan, memperbarui rata-rata rating, lalu **memberikan Poin Loyalty (1% nilai item)** apabila rating diisi, komentar **minimal 10 karakter**, dan item belum pernah menghasilkan poin. *(Revisi dari versi seminar: penambahan opsi publik/anonim dan perolehan Poin Loyalty.)*

---

## 30. Sequence Diagram: Melihat Daftar Produk (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vProductList
    participant cProduct
    participant sProduct
    participant DB

    Admin->>vProductList: membuka halaman manajemen produk
    activate vProductList
    vProductList->>cProduct: getAllProducts(page, limit, filters)
    activate cProduct
    cProduct->>sProduct: getAllProducts(page, limit, filters)
    activate sProduct
    sProduct->>DB: getAllProducts(page, limit, filters)
    activate DB
    DB-->>sProduct: data produk
    deactivate DB
    sProduct-->>cProduct: data produk
    deactivate sProduct
    cProduct-->>vProductList: data produk
    deactivate cProduct
    vProductList-->>Admin: tabel produk dengan nama, harga, stok, dan status
    deactivate vProductList
```

Gambar 3.82 merupakan sequence diagram dari melihat daftar produk oleh Admin. Proses melihat daftar produk dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen produk pada antarmuka vProductList. vProductList kemudian memanggil getAllProducts(page, limit, filters) ke cProduct. Selanjutnya, cProduct memanggil getAllProducts(page, limit, filters) pada sProduct. Fungsi ini berinteraksi dengan DB melalui getAllProducts(page, limit, filters). Setelah DB mengonfirmasi success fetch, data produk diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vProductList. Sistem menampilkan tabel produk dengan kolom nama, harga, stok, dan status kepada Admin.

---

## 31. Sequence Diagram: Menambahkan Produk (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vAddProductModal
    participant cProduct
    participant sProduct
    participant Cloudinary
    participant DB

    Admin->>vAddProductModal: mengisi form produk baru dan upload gambar
    activate vAddProductModal
    vAddProductModal->>cProduct: createProduct(productData, files)
    activate cProduct
    cProduct->>sProduct: createProduct(productData, files)
    activate sProduct
    sProduct->>Cloudinary: uploadImage(files)
    activate Cloudinary
    Cloudinary-->>sProduct: url gambar
    deactivate Cloudinary
    sProduct->>DB: storeProduct(productData, imageUrl)
    activate DB
    DB-->>sProduct: success store
    deactivate DB
    sProduct-->>cProduct: success store
    deactivate sProduct
    cProduct-->>vAddProductModal: success store
    deactivate cProduct
    vAddProductModal-->>Admin: notifikasi berhasil dan tutup modal
    deactivate vAddProductModal
```

Gambar 3.83 merupakan sequence diagram dari menambahkan produk oleh Admin. Proses menambahkan produk dimulai ketika Admin menginisiasi tindakan dengan mengisi form produk baru dan mengunggah gambar pada antarmuka vAddProductModal. vAddProductModal kemudian memanggil createProduct(productData, files) ke cProduct. Selanjutnya, cProduct memanggil createProduct(productData, files) pada sProduct. sProduct mengunggah gambar ke Cloudinary melalui uploadImage(files) dan menerima url gambar. Kemudian sProduct menyimpan data produk melalui storeProduct(productData, imageUrl). Setelah DB mengonfirmasi success store, informasi diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vAddProductModal. Sistem menampilkan notifikasi berhasil dan menutup modal.

---

## 32. Sequence Diagram: Mengedit Produk (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vUpdateProductModal
    participant cProduct
    participant sProduct
    participant Cloudinary
    participant DB

    Admin->>vUpdateProductModal: klik edit pada produk yang dipilih
    activate vUpdateProductModal
    vUpdateProductModal->>cProduct: getProductById(productId)
    activate cProduct
    cProduct->>sProduct: getProductById(productId)
    activate sProduct
    sProduct->>DB: getProductById(productId)
    activate DB
    DB-->>sProduct: data produk
    deactivate DB
    sProduct-->>cProduct: data produk
    deactivate sProduct
    cProduct-->>vUpdateProductModal: data produk untuk form edit
    deactivate cProduct

    Admin->>vUpdateProductModal: mengubah data dan klik "Simpan"
    vUpdateProductModal->>cProduct: updateProduct(productId, productData, files)
    activate cProduct
    cProduct->>sProduct: updateProduct(productId, productData, files)
    activate sProduct

    alt ada gambar baru
        sProduct->>Cloudinary: uploadImage(files)
        activate Cloudinary
        Cloudinary-->>sProduct: url gambar baru
        deactivate Cloudinary
    end

    sProduct->>DB: updateProduct(productId, productData)
    activate DB
    DB-->>sProduct: success update
    deactivate DB
    sProduct-->>cProduct: success update
    deactivate sProduct
    cProduct-->>vUpdateProductModal: success update
    deactivate cProduct
    vUpdateProductModal-->>Admin: notifikasi berhasil dan tutup modal
    deactivate vUpdateProductModal
```

Gambar 3.84 merupakan sequence diagram dari mengedit produk oleh Admin. Proses mengedit produk dimulai ketika Admin menginisiasi tindakan dengan mengklik tombol edit pada produk yang dipilih melalui antarmuka vUpdateProductModal. vUpdateProductModal memanggil getProductById(productId) ke cProduct untuk mengambil data produk terkini. Selanjutnya, cProduct memanggil getProductById(productId) pada sProduct. Fungsi ini berinteraksi dengan DB melalui getProductById(productId). Data produk ditampilkan pada form edit. Setelah Admin menyimpan perubahan, vUpdateProductModal memanggil updateProduct(productId, productData, files) ke cProduct. Apabila ada gambar baru, sProduct mengunggahnya ke Cloudinary melalui uploadImage(files). Kemudian sProduct memperbarui data melalui updateProduct(productId, productData). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vUpdateProductModal. Sistem menampilkan notifikasi berhasil dan menutup modal.

---

## 33. Sequence Diagram: Menghapus Produk (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vProductList
    participant cProduct
    participant sProduct
    participant DB

    Admin->>vProductList: klik tombol hapus pada produk
    activate vProductList
    vProductList-->>Admin: dialog konfirmasi
    Admin->>vProductList: konfirmasi penghapusan
    vProductList->>cProduct: deleteProduct(productId)
    activate cProduct
    cProduct->>sProduct: deleteProduct(productId)
    activate sProduct
    sProduct->>DB: deleteProduct(productId)
    activate DB
    DB-->>sProduct: success delete
    deactivate DB
    sProduct-->>cProduct: success delete
    deactivate sProduct
    cProduct-->>vProductList: success delete
    deactivate cProduct
    vProductList-->>Admin: notifikasi produk dihapus dan daftar diperbarui
    deactivate vProductList
```

Gambar 3.85 merupakan sequence diagram dari menghapus produk oleh Admin. Proses menghapus produk dimulai ketika Admin menginisiasi tindakan dengan mengklik tombol hapus pada produk di antarmuka vProductList. Sistem menampilkan dialog konfirmasi terlebih dahulu. Setelah Admin mengonfirmasi, vProductList memanggil deleteProduct(productId) ke cProduct. Selanjutnya, cProduct memanggil deleteProduct(productId) pada sProduct. Fungsi ini berinteraksi dengan DB melalui deleteProduct(productId). Setelah DB mengonfirmasi success delete, informasi diteruskan kembali ke sProduct, kemudian ke cProduct, dan akhirnya ke vProductList. Sistem menampilkan notifikasi produk berhasil dihapus dan memperbarui daftar produk kepada Admin.

---

## 34. Sequence Diagram: Mengelola Kategori

```mermaid
sequenceDiagram
    actor Admin
    participant vCategories
    participant cCategory
    participant sCategory
    participant DB

    Admin->>vCategories: membuka halaman manajemen kategori
    activate vCategories
    vCategories->>cCategory: getAllCategories()
    activate cCategory
    cCategory->>sCategory: getAllCategories()
    activate sCategory
    sCategory->>DB: getAllCategories()
    activate DB
    DB-->>sCategory: data kategori
    deactivate DB
    sCategory-->>cCategory: data kategori
    deactivate sCategory
    cCategory-->>vCategories: data kategori
    deactivate cCategory
    vCategories-->>Admin: tabel kategori

    alt tambah kategori
        Admin->>vCategories: mengisi form dan klik "Tambah"
        vCategories->>cCategory: createCategory(name, description)
        activate cCategory
        cCategory->>sCategory: createCategory(name, description)
        activate sCategory
        sCategory->>DB: storeCategory(name, description)
        activate DB
        DB-->>sCategory: success store
        deactivate DB
        sCategory-->>cCategory: success store
        deactivate sCategory
        cCategory-->>vCategories: success store
        deactivate cCategory
        vCategories-->>Admin: daftar kategori diperbarui
    else edit kategori
        Admin->>vCategories: mengubah data dan klik "Simpan"
        vCategories->>cCategory: updateCategory(categoryId, data)
        activate cCategory
        cCategory->>sCategory: updateCategory(categoryId, data)
        activate sCategory
        sCategory->>DB: updateCategory(categoryId, data)
        activate DB
        DB-->>sCategory: success update
        deactivate DB
        sCategory-->>cCategory: success update
        deactivate sCategory
        cCategory-->>vCategories: success update
        deactivate cCategory
        vCategories-->>Admin: daftar kategori diperbarui
    else hapus kategori
        Admin->>vCategories: klik hapus dan konfirmasi
        vCategories->>cCategory: deleteCategory(categoryId)
        activate cCategory
        cCategory->>sCategory: deleteCategory(categoryId)
        activate sCategory
        sCategory->>DB: deleteCategory(categoryId)
        activate DB
        DB-->>sCategory: success delete
        deactivate DB
        sCategory-->>cCategory: success delete
        deactivate sCategory
        cCategory-->>vCategories: success delete
        deactivate cCategory
        vCategories-->>Admin: daftar kategori diperbarui
    end
    deactivate vCategories
```

Gambar 3.86 merupakan sequence diagram dari mengelola kategori. Proses mengelola kategori dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen kategori pada antarmuka vCategories. vCategories kemudian memanggil getAllCategories() ke cCategory. Selanjutnya, cCategory memanggil getAllCategories() pada sCategory. Fungsi ini berinteraksi dengan DB melalui getAllCategories(). Setelah DB mengonfirmasi success fetch, data kategori ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vCategories memanggil createCategory(name, description) ke cCategory, dan sCategory menyimpan data melalui storeCategory(name, description). Pada pengeditan, vCategories memanggil updateCategory(categoryId, data), dan sCategory memperbarui data melalui updateCategory(categoryId, data). Pada penghapusan, vCategories memanggil deleteCategory(categoryId), dan sCategory menghapus data melalui deleteCategory(categoryId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sCategory, kemudian ke cCategory, dan akhirnya ke vCategories. Sistem memperbarui daftar kategori kepada Admin.

---

## 35. Sequence Diagram: Mengelola Brand

```mermaid
sequenceDiagram
    actor Admin
    participant vBrands
    participant cBrand
    participant sBrand
    participant DB

    Admin->>vBrands: membuka halaman manajemen brand
    activate vBrands
    vBrands->>cBrand: getAllBrands()
    activate cBrand
    cBrand->>sBrand: getAllBrands()
    activate sBrand
    sBrand->>DB: getAllBrands()
    activate DB
    DB-->>sBrand: data brand
    deactivate DB
    sBrand-->>cBrand: data brand
    deactivate sBrand
    cBrand-->>vBrands: data brand
    deactivate cBrand
    vBrands-->>Admin: tabel brand

    alt tambah brand
        Admin->>vBrands: mengisi form brand dan klik "Tambah"
        vBrands->>cBrand: createBrand(name, description)
        activate cBrand
        cBrand->>sBrand: createBrand(name, description)
        activate sBrand
        sBrand->>DB: storeBrand(name, description)
        activate DB
        DB-->>sBrand: success store
        deactivate DB
        sBrand-->>cBrand: success store
        deactivate sBrand
        cBrand-->>vBrands: success store
        deactivate cBrand
        vBrands-->>Admin: daftar brand diperbarui
    else edit brand
        Admin->>vBrands: mengubah data dan klik "Simpan"
        vBrands->>cBrand: updateBrand(brandId, data)
        activate cBrand
        cBrand->>sBrand: updateBrand(brandId, data)
        activate sBrand
        sBrand->>DB: updateBrand(brandId, data)
        activate DB
        DB-->>sBrand: success update
        deactivate DB
        sBrand-->>cBrand: success update
        deactivate sBrand
        cBrand-->>vBrands: success update
        deactivate cBrand
        vBrands-->>Admin: daftar brand diperbarui
    else hapus brand
        Admin->>vBrands: klik hapus dan konfirmasi
        vBrands->>cBrand: deleteBrand(brandId)
        activate cBrand
        cBrand->>sBrand: deleteBrand(brandId)
        activate sBrand
        sBrand->>DB: deleteBrand(brandId)
        activate DB
        DB-->>sBrand: success delete
        deactivate DB
        sBrand-->>cBrand: success delete
        deactivate sBrand
        cBrand-->>vBrands: success delete
        deactivate cBrand
        vBrands-->>Admin: daftar brand diperbarui
    end
    deactivate vBrands
```

Gambar 3.87 merupakan sequence diagram dari mengelola brand. Proses mengelola brand dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen brand pada antarmuka vBrands. vBrands kemudian memanggil getAllBrands() ke cBrand. Selanjutnya, cBrand memanggil getAllBrands() pada sBrand. Fungsi ini berinteraksi dengan DB melalui getAllBrands(). Setelah DB mengonfirmasi success fetch, data brand ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vBrands memanggil createBrand(name, description) ke cBrand, dan sBrand menyimpan data melalui storeBrand(name, description). Pada pengeditan, vBrands memanggil updateBrand(brandId, data), dan sBrand memperbarui data melalui updateBrand(brandId, data). Pada penghapusan, vBrands memanggil deleteBrand(brandId), dan sBrand menghapus data melalui deleteBrand(brandId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sBrand, kemudian ke cBrand, dan akhirnya ke vBrands. Sistem memperbarui daftar brand kepada Admin.

---

## 36. Sequence Diagram: Melihat Daftar Pesanan (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant cOrder
    participant sOrder
    participant DB

    Admin->>vOrderList: membuka halaman manajemen pesanan
    activate vOrderList
    vOrderList->>cOrder: getOrdersByAdmin(page, filters)
    activate cOrder
    cOrder->>sOrder: getOrdersByAdmin(page, filters)
    activate sOrder
    sOrder->>DB: getOrdersByAdmin(page, filters)
    activate DB
    DB-->>sOrder: data pesanan
    deactivate DB
    sOrder-->>cOrder: data pesanan
    deactivate sOrder
    cOrder-->>vOrderList: data pesanan
    deactivate cOrder
    vOrderList-->>Admin: tabel pesanan dengan status dan filter
    deactivate vOrderList
```

Gambar 3.88 merupakan sequence diagram dari melihat daftar pesanan oleh Admin. Proses melihat daftar pesanan dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen pesanan pada antarmuka vOrderList. vOrderList kemudian memanggil getOrdersByAdmin(page, filters) ke cOrder. Selanjutnya, cOrder memanggil getOrdersByAdmin(page, filters) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrdersByAdmin(page, filters). Setelah DB mengonfirmasi success fetch, data pesanan diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderList. Sistem menampilkan tabel pesanan dengan status dan filter kepada Admin.

---

## 37. Sequence Diagram: Melihat Detail Pesanan (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant vDetailOrderModal
    participant cOrder
    participant sOrder
    participant DB

    Admin->>vOrderList: klik tombol detail pada pesanan
    activate vOrderList
    vOrderList-->>vDetailOrderModal: buka modal detail pesanan
    deactivate vOrderList
    activate vDetailOrderModal
    vDetailOrderModal->>cOrder: getOrderById(orderId)
    activate cOrder
    cOrder->>sOrder: getOrderById(orderId)
    activate sOrder
    sOrder->>DB: getOrderById(orderId)
    activate DB
    DB-->>sOrder: data pesanan lengkap
    deactivate DB
    sOrder-->>cOrder: data pesanan lengkap
    deactivate sOrder
    cOrder-->>vDetailOrderModal: data pesanan lengkap
    deactivate cOrder
    vDetailOrderModal-->>Admin: detail pesanan, item, riwayat status, dan informasi pembayaran
    deactivate vDetailOrderModal
```

Gambar 3.89 merupakan sequence diagram dari melihat detail pesanan oleh Admin. Proses melihat detail pesanan dimulai ketika Admin menginisiasi tindakan dengan mengklik tombol detail pada pesanan di antarmuka vOrderList. vOrderList kemudian membuka modal vDetailOrderModal. vDetailOrderModal memanggil getOrderById(orderId) ke cOrder. Selanjutnya, cOrder memanggil getOrderById(orderId) pada sOrder. Fungsi ini berinteraksi dengan DB melalui getOrderById(orderId). Setelah DB mengonfirmasi success fetch, data pesanan lengkap diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vDetailOrderModal. Sistem menampilkan detail pesanan, item, riwayat status, dan informasi pembayaran kepada Admin.

---

## 38. Sequence Diagram: Membatalkan Pesanan (Admin)

```mermaid
sequenceDiagram
    actor Admin
    participant vOrderList
    participant cOrder
    participant sOrder
    participant DB
    participant Email

    Admin->>vOrderList: klik "Batalkan Pesanan"
    activate vOrderList
    vOrderList-->>Admin: dialog konfirmasi
    Admin->>vOrderList: memasukkan alasan pembatalan dan konfirmasi
    vOrderList->>cOrder: cancelOrderByAdmin(orderId, reason)
    activate cOrder
    cOrder->>sOrder: cancelOrderByAdmin(orderId, reason)
    activate sOrder
    sOrder->>DB: cancelOrder(orderId, reason)
    activate DB
    DB-->>sOrder: success update
    deactivate DB
    sOrder->>DB: restoreStock(orderId)
    activate DB
    DB-->>sOrder: success update
    deactivate DB
    sOrder->>Email: kirim notifikasi pembatalan ke Customer
    activate Email
    Email-->>sOrder: success
    deactivate Email
    sOrder-->>cOrder: success cancel
    deactivate sOrder
    cOrder-->>vOrderList: success cancel
    deactivate cOrder
    vOrderList-->>Admin: notifikasi berhasil
    deactivate vOrderList
```

Gambar 3.90 merupakan sequence diagram dari membatalkan pesanan oleh Admin. Proses membatalkan pesanan dimulai ketika Admin menginisiasi tindakan dengan mengklik "Batalkan Pesanan" pada antarmuka vOrderList. Sistem menampilkan dialog konfirmasi dan Admin memasukkan alasan pembatalan. vOrderList kemudian memanggil cancelOrderByAdmin(orderId, reason) ke cOrder. Selanjutnya, cOrder memanggil cancelOrderByAdmin(orderId, reason) pada sOrder. Fungsi ini berinteraksi dengan DB melalui cancelOrder(orderId, reason) untuk mengubah status pesanan dan menyimpan alasan pembatalan. Kemudian sOrder mengembalikan stok melalui restoreStock(orderId). Setelah DB mengonfirmasi success update, sOrder mengirimkan notifikasi pembatalan ke Customer melalui Email. Informasi diteruskan kembali ke sOrder, kemudian ke cOrder, dan akhirnya ke vOrderList. Sistem menampilkan notifikasi berhasil kepada Admin.

---

## 39. Sequence Diagram: Melihat Daftar Pengguna

```mermaid
sequenceDiagram
    actor Admin
    participant vUserList
    participant cUser
    participant sUser
    participant DB

    Admin->>vUserList: membuka halaman manajemen pengguna
    activate vUserList
    vUserList->>cUser: getAllUsers(page, search)
    activate cUser
    cUser->>sUser: getAllUsers(page, search)
    activate sUser
    sUser->>DB: getAllUsers(page, search)
    activate DB
    DB-->>sUser: data pengguna
    deactivate DB
    sUser-->>cUser: data pengguna
    deactivate sUser
    cUser-->>vUserList: data pengguna
    deactivate cUser
    vUserList-->>Admin: tabel pengguna dengan status akun
    deactivate vUserList
```

Gambar 3.91 merupakan sequence diagram dari melihat daftar pengguna oleh Admin. Proses melihat daftar pengguna dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen pengguna pada antarmuka vUserList. vUserList kemudian memanggil getAllUsers(page, search) ke cUser. Selanjutnya, cUser memanggil getAllUsers(page, search) pada sUser. Fungsi ini berinteraksi dengan DB melalui getAllUsers(page, search). Setelah DB mengonfirmasi success fetch, data pengguna diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vUserList. Sistem menampilkan tabel daftar pengguna dengan status akun kepada Admin.

---

## 40. Sequence Diagram: Melihat Detail Pengguna

```mermaid
sequenceDiagram
    actor Admin
    participant vUserList
    participant cUser
    participant sUser
    participant DB

    Admin->>vUserList: klik tombol detail pada pengguna
    activate vUserList
    vUserList->>cUser: getUserById(userId)
    activate cUser
    cUser->>sUser: getUserById(userId)
    activate sUser
    sUser->>DB: getUserById(userId)
    activate DB
    DB-->>sUser: data pengguna
    deactivate DB

    alt pengguna tidak ditemukan
        sUser-->>cUser: pengguna tidak ditemukan
        cUser-->>vUserList: pengguna tidak ditemukan
        vUserList-->>Admin: pesan kesalahan
    else pengguna ditemukan
        sUser-->>cUser: data pengguna lengkap
        cUser-->>vUserList: data pengguna lengkap
        vUserList-->>Admin: informasi lengkap pengguna
    end
    deactivate sUser
    deactivate cUser
    deactivate vUserList
```

Gambar 3.92 merupakan sequence diagram dari melihat detail pengguna oleh Admin. Proses melihat detail pengguna dimulai ketika Admin menginisiasi tindakan dengan mengklik tombol detail pada pengguna di antarmuka vUserList. vUserList kemudian memanggil getUserById(userId) ke cUser. Selanjutnya, cUser memanggil getUserById(userId) pada sUser. Fungsi ini berinteraksi dengan DB melalui getUserById(userId). Apabila pengguna tidak ditemukan, informasi ini diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke Admin dengan pesan kesalahan. Apabila pengguna ditemukan, data pengguna lengkap diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vUserList. Sistem menampilkan informasi lengkap pengguna kepada Admin.

---

## 41. Sequence Diagram: Mengaktifkan / Menonaktifkan Pengguna

```mermaid
sequenceDiagram
    actor Admin
    participant vUserList
    participant cUser
    participant sUser
    participant DB

    Admin->>vUserList: klik toggle aktif/nonaktif pada pengguna
    activate vUserList
    vUserList-->>Admin: dialog konfirmasi
    Admin->>vUserList: konfirmasi tindakan
    vUserList->>cUser: updateUserStatus(userId, isActive)
    activate cUser
    cUser->>sUser: updateUserStatus(userId, isActive)
    activate sUser
    sUser->>DB: updateUserStatus(userId, isActive)
    activate DB
    DB-->>sUser: success update
    deactivate DB
    sUser-->>cUser: success update
    deactivate sUser
    cUser-->>vUserList: success update
    deactivate cUser
    vUserList-->>Admin: notifikasi berhasil dan tabel diperbarui
    deactivate vUserList
```

Gambar 3.93 merupakan sequence diagram dari mengaktifkan atau menonaktifkan pengguna oleh Admin. Proses ini dimulai ketika Admin menginisiasi tindakan dengan mengklik toggle aktif/nonaktif pada pengguna di antarmuka vUserList. Sistem menampilkan dialog konfirmasi. Setelah Admin mengonfirmasi, vUserList memanggil updateUserStatus(userId, isActive) ke cUser. Selanjutnya, cUser memanggil updateUserStatus(userId, isActive) pada sUser. Fungsi ini berinteraksi dengan DB melalui updateUserStatus(userId, isActive). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sUser, kemudian ke cUser, dan akhirnya ke vUserList. Sistem menampilkan notifikasi berhasil dan memperbarui tabel kepada Admin.

---

## 42. Sequence Diagram: Melihat Pengaturan Toko

```mermaid
sequenceDiagram
    actor Admin
    participant vStoreSettings
    participant cStoreSettings
    participant sStoreSettings
    participant DB

    Admin->>vStoreSettings: membuka halaman pengaturan toko
    activate vStoreSettings
    vStoreSettings->>cStoreSettings: getStoreSettings()
    activate cStoreSettings
    cStoreSettings->>sStoreSettings: getStoreSettings()
    activate sStoreSettings
    sStoreSettings->>DB: getStoreSettings()
    activate DB
    DB-->>sStoreSettings: data pengaturan toko
    deactivate DB
    sStoreSettings-->>cStoreSettings: data pengaturan toko
    deactivate sStoreSettings
    cStoreSettings-->>vStoreSettings: data pengaturan toko
    deactivate cStoreSettings
    vStoreSettings-->>Admin: halaman pengaturan toko saat ini
    deactivate vStoreSettings
```

Gambar 3.94 merupakan sequence diagram dari melihat pengaturan toko. Proses melihat pengaturan toko dimulai ketika Admin menginisiasi tindakan dengan membuka halaman pengaturan toko pada antarmuka vStoreSettings. vStoreSettings kemudian memanggil getStoreSettings() ke cStoreSettings. Selanjutnya, cStoreSettings memanggil getStoreSettings() pada sStoreSettings. Fungsi ini berinteraksi dengan DB melalui getStoreSettings(). Setelah DB mengonfirmasi success fetch, data pengaturan toko diteruskan kembali ke sStoreSettings, kemudian ke cStoreSettings, dan akhirnya ke vStoreSettings. Sistem menampilkan pengaturan toko saat ini kepada Admin.

---

## 43. Sequence Diagram: Mengedit Pengaturan Toko

```mermaid
sequenceDiagram
    actor Admin
    participant vStoreSettings
    participant cStoreSettings
    participant sStoreSettings
    participant DB

    Admin->>vStoreSettings: mengubah pengaturan toko dan klik "Simpan"
    activate vStoreSettings
    vStoreSettings->>cStoreSettings: updateStoreSettings(data)
    activate cStoreSettings
    cStoreSettings->>sStoreSettings: updateStoreSettings(data)
    activate sStoreSettings

    alt validasi gagal
        sStoreSettings-->>cStoreSettings: data tidak valid
        cStoreSettings-->>vStoreSettings: data tidak valid
        vStoreSettings-->>Admin: pesan validasi
    else validasi berhasil
        sStoreSettings->>DB: updateStoreSettings(data)
        activate DB
        DB-->>sStoreSettings: success update
        deactivate DB
        sStoreSettings-->>cStoreSettings: success update
        cStoreSettings-->>vStoreSettings: success update
        vStoreSettings-->>Admin: notifikasi berhasil
    end
    deactivate sStoreSettings
    deactivate cStoreSettings
    deactivate vStoreSettings
```

Gambar 3.95 merupakan sequence diagram dari mengedit pengaturan toko. Proses mengedit pengaturan toko dimulai ketika Admin menginisiasi tindakan dengan mengubah pengaturan dan mengklik "Simpan" pada antarmuka vStoreSettings. vStoreSettings kemudian memanggil updateStoreSettings(data) ke cStoreSettings. Selanjutnya, cStoreSettings memanggil updateStoreSettings(data) pada sStoreSettings. sStoreSettings melakukan validasi data. Apabila validasi gagal, informasi ini diteruskan kembali ke Admin dengan pesan validasi. Apabila validasi berhasil, sStoreSettings memperbarui data melalui updateStoreSettings(data). Setelah DB mengonfirmasi success update, informasi diteruskan kembali ke sStoreSettings, kemudian ke cStoreSettings, dan akhirnya ke vStoreSettings. Sistem menampilkan notifikasi berhasil kepada Admin.

---

## 44. Sequence Diagram: Mengelola Rekening Bank

```mermaid
sequenceDiagram
    actor Admin
    participant vBankAccount
    participant cBankAccount
    participant sBankAccount
    participant DB

    Admin->>vBankAccount: membuka halaman rekening bank
    activate vBankAccount
    vBankAccount->>cBankAccount: getAllBankAccounts()
    activate cBankAccount
    cBankAccount->>sBankAccount: getAllBankAccounts()
    activate sBankAccount
    sBankAccount->>DB: getAllBankAccounts()
    activate DB
    DB-->>sBankAccount: data rekening
    deactivate DB
    sBankAccount-->>cBankAccount: data rekening
    deactivate sBankAccount
    cBankAccount-->>vBankAccount: data rekening
    deactivate cBankAccount
    vBankAccount-->>Admin: daftar rekening bank

    alt tambah rekening
        Admin->>vBankAccount: mengisi form rekening baru dan klik "Simpan"
        vBankAccount->>cBankAccount: createBankAccount(data)
        activate cBankAccount
        cBankAccount->>sBankAccount: createBankAccount(data)
        activate sBankAccount
        sBankAccount->>DB: storeBankAccount(data)
        activate DB
        DB-->>sBankAccount: success store
        deactivate DB
        sBankAccount-->>cBankAccount: success store
        deactivate sBankAccount
        cBankAccount-->>vBankAccount: success store
        deactivate cBankAccount
        vBankAccount-->>Admin: daftar rekening diperbarui
    else edit rekening
        Admin->>vBankAccount: mengubah data rekening dan klik "Simpan"
        vBankAccount->>cBankAccount: updateBankAccount(accountId, data)
        activate cBankAccount
        cBankAccount->>sBankAccount: updateBankAccount(accountId, data)
        activate sBankAccount
        sBankAccount->>DB: updateBankAccount(accountId, data)
        activate DB
        DB-->>sBankAccount: success update
        deactivate DB
        sBankAccount-->>cBankAccount: success update
        deactivate sBankAccount
        cBankAccount-->>vBankAccount: success update
        deactivate cBankAccount
        vBankAccount-->>Admin: daftar rekening diperbarui
    else hapus rekening
        Admin->>vBankAccount: klik hapus dan konfirmasi
        vBankAccount->>cBankAccount: deleteBankAccount(accountId)
        activate cBankAccount
        cBankAccount->>sBankAccount: deleteBankAccount(accountId)
        activate sBankAccount
        sBankAccount->>DB: deleteBankAccount(accountId)
        activate DB
        DB-->>sBankAccount: success delete
        deactivate DB
        sBankAccount-->>cBankAccount: success delete
        deactivate sBankAccount
        cBankAccount-->>vBankAccount: success delete
        deactivate cBankAccount
        vBankAccount-->>Admin: daftar rekening diperbarui
    end
    deactivate vBankAccount
```

Gambar 3.96 merupakan sequence diagram dari mengelola rekening bank. Proses mengelola rekening bank dimulai ketika Admin menginisiasi tindakan dengan membuka halaman rekening bank pada antarmuka vBankAccount. vBankAccount kemudian memanggil getAllBankAccounts() ke cBankAccount. Selanjutnya, cBankAccount memanggil getAllBankAccounts() pada sBankAccount. Fungsi ini berinteraksi dengan DB melalui getAllBankAccounts(). Setelah DB mengonfirmasi success fetch, data rekening ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vBankAccount memanggil createBankAccount(data) ke cBankAccount, dan sBankAccount menyimpan data melalui storeBankAccount(data). Pada pengeditan, vBankAccount memanggil updateBankAccount(accountId, data), dan sBankAccount memperbarui data melalui updateBankAccount(accountId, data). Pada penghapusan, vBankAccount memanggil deleteBankAccount(accountId), dan sBankAccount menghapus data melalui deleteBankAccount(accountId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sBankAccount, kemudian ke cBankAccount, dan akhirnya ke vBankAccount. Sistem memperbarui daftar rekening bank kepada Admin.

---

## 45. Sequence Diagram: Mengelola Pengumuman

```mermaid
sequenceDiagram
    actor Admin
    participant vAnnouncements
    participant cAnnouncement
    participant sAnnouncement
    participant DB

    Admin->>vAnnouncements: membuka halaman pengumuman
    activate vAnnouncements
    vAnnouncements->>cAnnouncement: getAllAnnouncements()
    activate cAnnouncement
    cAnnouncement->>sAnnouncement: getAllAnnouncements()
    activate sAnnouncement
    sAnnouncement->>DB: getAllAnnouncements()
    activate DB
    DB-->>sAnnouncement: data pengumuman
    deactivate DB
    sAnnouncement-->>cAnnouncement: data pengumuman
    deactivate sAnnouncement
    cAnnouncement-->>vAnnouncements: data pengumuman
    deactivate cAnnouncement
    vAnnouncements-->>Admin: daftar pengumuman

    alt tambah pengumuman
        Admin->>vAnnouncements: mengisi judul dan konten pengumuman
        vAnnouncements->>cAnnouncement: createAnnouncement(title, content)
        activate cAnnouncement
        cAnnouncement->>sAnnouncement: createAnnouncement(title, content)
        activate sAnnouncement
        sAnnouncement->>DB: storeAnnouncement(title, content)
        activate DB
        DB-->>sAnnouncement: success store
        deactivate DB
        sAnnouncement-->>cAnnouncement: success store
        deactivate sAnnouncement
        cAnnouncement-->>vAnnouncements: success store
        deactivate cAnnouncement
        vAnnouncements-->>Admin: daftar pengumuman diperbarui
    else edit pengumuman
        Admin->>vAnnouncements: mengubah konten pengumuman
        vAnnouncements->>cAnnouncement: updateAnnouncement(announcementId, data)
        activate cAnnouncement
        cAnnouncement->>sAnnouncement: updateAnnouncement(announcementId, data)
        activate sAnnouncement
        sAnnouncement->>DB: updateAnnouncement(announcementId, data)
        activate DB
        DB-->>sAnnouncement: success update
        deactivate DB
        sAnnouncement-->>cAnnouncement: success update
        deactivate sAnnouncement
        cAnnouncement-->>vAnnouncements: success update
        deactivate cAnnouncement
        vAnnouncements-->>Admin: daftar pengumuman diperbarui
    else hapus pengumuman
        Admin->>vAnnouncements: klik hapus dan konfirmasi
        vAnnouncements->>cAnnouncement: deleteAnnouncement(announcementId)
        activate cAnnouncement
        cAnnouncement->>sAnnouncement: deleteAnnouncement(announcementId)
        activate sAnnouncement
        sAnnouncement->>DB: deleteAnnouncement(announcementId)
        activate DB
        DB-->>sAnnouncement: success delete
        deactivate DB
        sAnnouncement-->>cAnnouncement: success delete
        deactivate sAnnouncement
        cAnnouncement-->>vAnnouncements: success delete
        deactivate cAnnouncement
        vAnnouncements-->>Admin: daftar pengumuman diperbarui
    end
    deactivate vAnnouncements
```

Gambar 3.97 merupakan sequence diagram dari mengelola pengumuman. Proses mengelola pengumuman dimulai ketika Admin menginisiasi tindakan dengan membuka halaman pengumuman pada antarmuka vAnnouncements. vAnnouncements kemudian memanggil getAllAnnouncements() ke cAnnouncement. Selanjutnya, cAnnouncement memanggil getAllAnnouncements() pada sAnnouncement. Fungsi ini berinteraksi dengan DB melalui getAllAnnouncements(). Setelah DB mengonfirmasi success fetch, data pengumuman ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vAnnouncements memanggil createAnnouncement(title, content) ke cAnnouncement, dan sAnnouncement menyimpan data melalui storeAnnouncement(title, content). Pada pengeditan, vAnnouncements memanggil updateAnnouncement(announcementId, data), dan sAnnouncement memperbarui data melalui updateAnnouncement(announcementId, data). Pada penghapusan, vAnnouncements memanggil deleteAnnouncement(announcementId), dan sAnnouncement menghapus data melalui deleteAnnouncement(announcementId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sAnnouncement, kemudian ke cAnnouncement, dan akhirnya ke vAnnouncements. Sistem memperbarui daftar pengumuman kepada Admin.

---

## 46. Sequence Diagram: Mengelola Pengeluaran

```mermaid
sequenceDiagram
    actor Admin
    participant vExpenses
    participant cExpense
    participant sExpense
    participant DB

    Admin->>vExpenses: membuka halaman manajemen pengeluaran
    activate vExpenses
    vExpenses->>cExpense: getAllExpenses(page, filters)
    activate cExpense
    cExpense->>sExpense: getAllExpenses(page, filters)
    activate sExpense
    sExpense->>DB: getAllExpenses(page, filters)
    activate DB
    DB-->>sExpense: data pengeluaran
    deactivate DB
    sExpense-->>cExpense: data pengeluaran
    deactivate sExpense
    cExpense-->>vExpenses: data pengeluaran
    deactivate cExpense
    vExpenses-->>Admin: tabel pengeluaran

    alt tambah pengeluaran
        Admin->>vExpenses: mengisi form pengeluaran
        vExpenses->>cExpense: createExpense(data)
        activate cExpense
        cExpense->>sExpense: createExpense(data)
        activate sExpense
        sExpense->>DB: storeExpense(data)
        activate DB
        DB-->>sExpense: success store
        deactivate DB
        sExpense-->>cExpense: success store
        deactivate sExpense
        cExpense-->>vExpenses: success store
        deactivate cExpense
        vExpenses-->>Admin: daftar pengeluaran diperbarui
    else edit pengeluaran
        Admin->>vExpenses: mengubah data pengeluaran
        vExpenses->>cExpense: updateExpense(expenseId, data)
        activate cExpense
        cExpense->>sExpense: updateExpense(expenseId, data)
        activate sExpense
        sExpense->>DB: updateExpense(expenseId, data)
        activate DB
        DB-->>sExpense: success update
        deactivate DB
        sExpense-->>cExpense: success update
        deactivate sExpense
        cExpense-->>vExpenses: success update
        deactivate cExpense
        vExpenses-->>Admin: daftar pengeluaran diperbarui
    else hapus pengeluaran
        Admin->>vExpenses: klik hapus dan konfirmasi
        vExpenses->>cExpense: deleteExpense(expenseId)
        activate cExpense
        cExpense->>sExpense: deleteExpense(expenseId)
        activate sExpense
        sExpense->>DB: deleteExpense(expenseId)
        activate DB
        DB-->>sExpense: success delete
        deactivate DB
        sExpense-->>cExpense: success delete
        deactivate sExpense
        cExpense-->>vExpenses: success delete
        deactivate cExpense
        vExpenses-->>Admin: daftar pengeluaran diperbarui
    end
    deactivate vExpenses
```

Gambar 3.98 merupakan sequence diagram dari mengelola pengeluaran. Proses mengelola pengeluaran dimulai ketika Admin menginisiasi tindakan dengan membuka halaman manajemen pengeluaran pada antarmuka vExpenses. vExpenses kemudian memanggil getAllExpenses(page, filters) ke cExpense. Selanjutnya, cExpense memanggil getAllExpenses(page, filters) pada sExpense. Fungsi ini berinteraksi dengan DB melalui getAllExpenses(page, filters). Setelah DB mengonfirmasi success fetch, data pengeluaran ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vExpenses memanggil createExpense(data) ke cExpense, dan sExpense menyimpan data melalui storeExpense(data). Pada pengeditan, vExpenses memanggil updateExpense(expenseId, data), dan sExpense memperbarui data melalui updateExpense(expenseId, data). Pada penghapusan, vExpenses memanggil deleteExpense(expenseId), dan sExpense menghapus data melalui deleteExpense(expenseId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sExpense, kemudian ke cExpense, dan akhirnya ke vExpenses. Sistem memperbarui daftar pengeluaran kepada Admin.

---

## 47. Sequence Diagram: Mengelola Pembayaran Distributor

```mermaid
sequenceDiagram
    actor Admin
    participant vDistributors
    participant cDistributor
    participant sDistributor
    participant DB

    Admin->>vDistributors: membuka halaman pembayaran distributor
    activate vDistributors
    vDistributors->>cDistributor: getAllDistributorPayments(page)
    activate cDistributor
    cDistributor->>sDistributor: getAllDistributorPayments(page)
    activate sDistributor
    sDistributor->>DB: getAllDistributorPayments(page)
    activate DB
    DB-->>sDistributor: data pembayaran distributor
    deactivate DB
    sDistributor-->>cDistributor: data pembayaran distributor
    deactivate sDistributor
    cDistributor-->>vDistributors: data pembayaran distributor
    deactivate cDistributor
    vDistributors-->>Admin: tabel pembayaran distributor

    alt tambah pembayaran
        Admin->>vDistributors: mengisi form pembayaran distributor
        vDistributors->>cDistributor: createDistributorPayment(data)
        activate cDistributor
        cDistributor->>sDistributor: createDistributorPayment(data)
        activate sDistributor
        sDistributor->>DB: storeDistributorPayment(data)
        activate DB
        DB-->>sDistributor: success store
        deactivate DB
        sDistributor-->>cDistributor: success store
        deactivate sDistributor
        cDistributor-->>vDistributors: success store
        deactivate cDistributor
        vDistributors-->>Admin: daftar pembayaran diperbarui
    else edit pembayaran
        Admin->>vDistributors: mengubah data pembayaran
        vDistributors->>cDistributor: updateDistributorPayment(paymentId, data)
        activate cDistributor
        cDistributor->>sDistributor: updateDistributorPayment(paymentId, data)
        activate sDistributor
        sDistributor->>DB: updateDistributorPayment(paymentId, data)
        activate DB
        DB-->>sDistributor: success update
        deactivate DB
        sDistributor-->>cDistributor: success update
        deactivate sDistributor
        cDistributor-->>vDistributors: success update
        deactivate cDistributor
        vDistributors-->>Admin: daftar pembayaran diperbarui
    else hapus pembayaran
        Admin->>vDistributors: klik hapus dan konfirmasi
        vDistributors->>cDistributor: deleteDistributorPayment(paymentId)
        activate cDistributor
        cDistributor->>sDistributor: deleteDistributorPayment(paymentId)
        activate sDistributor
        sDistributor->>DB: deleteDistributorPayment(paymentId)
        activate DB
        DB-->>sDistributor: success delete
        deactivate DB
        sDistributor-->>cDistributor: success delete
        deactivate sDistributor
        cDistributor-->>vDistributors: success delete
        deactivate cDistributor
        vDistributors-->>Admin: daftar pembayaran diperbarui
    end
    deactivate vDistributors
```

Gambar 3.99 merupakan sequence diagram dari mengelola pembayaran distributor. Proses mengelola pembayaran distributor dimulai ketika Admin menginisiasi tindakan dengan membuka halaman pembayaran distributor pada antarmuka vDistributors. vDistributors kemudian memanggil getAllDistributorPayments(page) ke cDistributor. Selanjutnya, cDistributor memanggil getAllDistributorPayments(page) pada sDistributor. Fungsi ini berinteraksi dengan DB melalui getAllDistributorPayments(page). Setelah DB mengonfirmasi success fetch, data pembayaran distributor ditampilkan kepada Admin. Proses mencakup tiga sub-proses: pada penambahan, vDistributors memanggil createDistributorPayment(data) ke cDistributor, dan sDistributor menyimpan data melalui storeDistributorPayment(data). Pada pengeditan, vDistributors memanggil updateDistributorPayment(paymentId, data), dan sDistributor memperbarui data melalui updateDistributorPayment(paymentId, data). Pada penghapusan, vDistributors memanggil deleteDistributorPayment(paymentId), dan sDistributor menghapus data melalui deleteDistributorPayment(paymentId). Setelah setiap operasi berhasil, informasi diteruskan kembali ke sDistributor, kemudian ke cDistributor, dan akhirnya ke vDistributors. Sistem memperbarui daftar pembayaran distributor kepada Admin.

---

## 48. Sequence Diagram: Melihat Dashboard Statistik

```mermaid
sequenceDiagram
    actor Admin
    participant vDashboard
    participant cStatistics
    participant sStatistics
    participant DB

    Admin->>vDashboard: membuka halaman dashboard statistik
    activate vDashboard

    vDashboard->>cStatistics: getGeneralStatistics()
    activate cStatistics
    cStatistics->>sStatistics: getGeneralStatistics()
    activate sStatistics
    sStatistics->>DB: getGeneralStatistics()
    activate DB
    DB-->>sStatistics: data statistik umum
    deactivate DB
    sStatistics-->>cStatistics: data statistik umum
    deactivate sStatistics
    cStatistics-->>vDashboard: data statistik umum
    deactivate cStatistics

    vDashboard->>cStatistics: getMonthlySales(year)
    activate cStatistics
    cStatistics->>sStatistics: getMonthlySales(year)
    activate sStatistics
    sStatistics->>DB: getMonthlySales(year)
    activate DB
    DB-->>sStatistics: data penjualan per bulan
    deactivate DB
    sStatistics-->>cStatistics: data penjualan per bulan
    deactivate sStatistics
    cStatistics-->>vDashboard: data penjualan per bulan
    deactivate cStatistics

    vDashboard->>cStatistics: getTopSellingProducts()
    activate cStatistics
    cStatistics->>sStatistics: getTopSellingProducts()
    activate sStatistics
    sStatistics->>DB: getTopSellingProducts()
    activate DB
    DB-->>sStatistics: data produk terlaris
    deactivate DB
    sStatistics-->>cStatistics: data produk terlaris
    deactivate sStatistics
    cStatistics-->>vDashboard: data produk terlaris
    deactivate cStatistics

    vDashboard->>cStatistics: getTopCategories()
    activate cStatistics
    cStatistics->>sStatistics: getTopCategories()
    activate sStatistics
    sStatistics->>DB: getTopCategories()
    activate DB
    DB-->>sStatistics: data kategori terlaris
    deactivate DB
    sStatistics-->>cStatistics: data kategori terlaris
    deactivate sStatistics
    cStatistics-->>vDashboard: data kategori terlaris
    deactivate cStatistics

    vDashboard-->>Admin: dashboard dengan grafik dan tabel statistik
    deactivate vDashboard
```

Gambar 3.100 merupakan sequence diagram dari melihat dashboard statistik. Proses melihat dashboard statistik dimulai ketika Admin menginisiasi tindakan dengan membuka halaman dashboard pada antarmuka vDashboard. vDashboard melakukan beberapa pemanggilan ke cStatistics. Pertama, vDashboard memanggil getGeneralStatistics() ke cStatistics. Selanjutnya, cStatistics memanggil getGeneralStatistics() pada sStatistics. Fungsi ini berinteraksi dengan DB melalui getGeneralStatistics(). Kedua, vDashboard memanggil getMonthlySales(year) untuk mengambil data penjualan per bulan. Ketiga, vDashboard memanggil getTopSellingProducts() untuk mengambil data produk terlaris. Keempat, vDashboard memanggil getTopCategories() untuk mengambil data kategori terlaris. Setelah DB mengonfirmasi success fetch untuk setiap pemanggilan, data diteruskan kembali ke sStatistics, kemudian ke cStatistics, dan akhirnya ke vDashboard. Sistem menampilkan dashboard lengkap dengan grafik dan tabel statistik kepada Admin.

---

## 49. Sequence Diagram: Mengelola Banner

```mermaid
sequenceDiagram
    actor Admin
    participant vBanner
    participant cMedia
    participant sMedia
    participant Cloudinary
    participant DB

    Admin->>vBanner: membuka halaman manajemen banner
    activate vBanner
    vBanner->>cMedia: getAllMedia(mediaType)
    activate cMedia
    cMedia->>sMedia: getAllMedia(mediaType)
    activate sMedia
    sMedia->>DB: findMany(mediaType)
    activate DB
    DB-->>sMedia: data banner
    deactivate DB
    sMedia-->>cMedia: data banner
    deactivate sMedia
    cMedia-->>vBanner: data banner
    deactivate cMedia
    vBanner-->>Admin: daftar banner dengan preview gambar

    Admin->>vBanner: klik edit pada banner
    vBanner->>cMedia: getMediaById(bannerId)
    activate cMedia
    cMedia->>sMedia: getMediaById(bannerId)
    activate sMedia
    sMedia->>DB: findUnique(bannerId)
    activate DB
    DB-->>sMedia: detail banner
    deactivate DB
    sMedia-->>cMedia: detail banner
    deactivate sMedia
    cMedia-->>vBanner: detail banner
    deactivate cMedia
    vBanner-->>Admin: form edit dengan data banner saat ini

    Admin->>vBanner: mengubah data banner dan/atau gambar
    vBanner->>cMedia: updateMedia(bannerId, data, file)
    activate cMedia
    cMedia->>sMedia: updateMedia(bannerId, data, file)
    activate sMedia
    alt ada gambar baru
        sMedia->>Cloudinary: uploadImage(file)
        activate Cloudinary
        Cloudinary-->>sMedia: url gambar baru
        deactivate Cloudinary
        sMedia->>DB: update(bannerId, data, urlBaru)
        activate DB
        DB-->>sMedia: success update
        deactivate DB
    else tidak ada gambar baru
        sMedia->>DB: update(bannerId, data, urlLama)
        activate DB
        DB-->>sMedia: success update
        deactivate DB
    end
    sMedia-->>cMedia: success update
    deactivate sMedia
    cMedia-->>vBanner: success update
    deactivate cMedia
    vBanner-->>Admin: daftar banner diperbarui
    deactivate vBanner
```

Gambar 3.101 merupakan sequence diagram dari mengelola banner. Proses dimulai ketika Admin membuka halaman manajemen banner pada antarmuka vBanner. vBanner kemudian memanggil getAllMedia(mediaType) ke cMedia, yang diteruskan ke sMedia. sMedia melakukan query findMany(mediaType) ke DB untuk mengambil seluruh data banner. Setelah data diperoleh, daftar banner beserta preview gambar ditampilkan kepada Admin. Ketika Admin ingin mengedit banner, Admin mengklik tombol edit pada salah satu banner. vBanner memanggil getMediaById(bannerId) ke cMedia, yang diteruskan ke sMedia untuk mengambil detail banner melalui findUnique(bannerId) ke DB. Data detail banner kemudian ditampilkan pada form edit. Admin dapat mengubah data banner seperti nama, deskripsi, sequence, link type, dan link value, serta dapat mengganti gambar banner dengan mengunggah file baru. vBanner memanggil updateMedia(bannerId, data, file) ke cMedia, yang diteruskan ke sMedia. Apabila Admin mengunggah gambar baru, sMedia mengunggah file tersebut ke Cloudinary melalui uploadImage(file) dan menyimpan URL gambar baru ke DB. Apabila Admin tidak mengunggah gambar baru, sMedia tetap menggunakan URL gambar lama dan hanya memperbarui data lainnya ke DB. Setelah operasi update berhasil, informasi diteruskan kembali ke cMedia, kemudian ke vBanner, dan daftar banner diperbarui untuk Admin.

---

## MODUL TAMBAHAN — SEQUENCE DIAGRAM FITUR BARU (PASCA-SEMINAR)

> Diagram No. 50–55 adalah fitur yang ditambahkan setelah seminar. Agar penomoran Gambar lama tidak bergeser, diberi nomor sub **Gambar 3.101a–3.101f**.

---

## 50. Sequence Diagram: Melihat Saldo & Riwayat Poin (Customer) (BARU)

```mermaid
sequenceDiagram
    actor Customer
    participant vPoint
    participant cPoint
    participant sPoint
    participant DB

    Customer->>vPoint: membuka halaman Poin Saya
    activate vPoint
    vPoint->>cPoint: getBalance()
    activate cPoint
    cPoint->>sPoint: getBalance(userId)
    activate sPoint
    sPoint->>DB: query saldo poin user
    activate DB
    DB-->>sPoint: saldo poin
    deactivate DB
    sPoint-->>cPoint: saldo poin
    deactivate sPoint
    cPoint-->>vPoint: saldo poin
    deactivate cPoint
    vPoint->>cPoint: getHistory(page, limit)
    activate cPoint
    cPoint->>sPoint: getHistory(userId, page, limit)
    activate sPoint
    sPoint->>DB: query riwayat poin (earn/redeem) + pagination
    activate DB
    DB-->>sPoint: daftar riwayat poin
    deactivate DB
    sPoint-->>cPoint: daftar riwayat poin
    deactivate sPoint
    cPoint-->>vPoint: daftar riwayat poin
    deactivate cPoint
    vPoint-->>Customer: tampilan saldo + riwayat poin
    deactivate vPoint
```

Gambar 3.101a merupakan sequence diagram dari melihat saldo dan riwayat poin. vPoint memanggil getBalance ke cPoint lalu sPoint untuk mengambil saldo poin, kemudian getHistory untuk mengambil riwayat perolehan dan penukaran poin (dengan pagination) dari DB, lalu menampilkannya kepada Customer. *(Fitur baru: modul Poin Loyalty.)*

---

## 51. Sequence Diagram: Mengelola Wishlist (Customer) (BARU)

```mermaid
sequenceDiagram
    actor Customer
    participant vProduct
    participant cWishlist
    participant sWishlist
    participant DB

    alt tambah atau hapus dari halaman produk
        Customer->>vProduct: menekan ikon wishlist
        activate vProduct
        alt produk belum di wishlist
            vProduct->>cWishlist: addWishlist(productId)
            activate cWishlist
            cWishlist->>sWishlist: addWishlist(userId, productId)
            activate sWishlist
            sWishlist->>DB: simpan produk ke wishlist
            activate DB
            DB-->>sWishlist: success
            deactivate DB
            sWishlist-->>cWishlist: success
            deactivate sWishlist
            cWishlist-->>vProduct: success
            deactivate cWishlist
        else produk sudah di wishlist
            vProduct->>cWishlist: removeWishlist(productId)
            activate cWishlist
            cWishlist->>sWishlist: removeWishlist(userId, productId)
            activate sWishlist
            sWishlist->>DB: hapus produk dari wishlist
            activate DB
            DB-->>sWishlist: success
            deactivate DB
            sWishlist-->>cWishlist: success
            deactivate sWishlist
            cWishlist-->>vProduct: success
            deactivate cWishlist
        end
        vProduct-->>Customer: status wishlist diperbarui
        deactivate vProduct
    else melihat daftar wishlist
        Customer->>vProduct: membuka halaman wishlist
        activate vProduct
        vProduct->>cWishlist: getWishlist()
        activate cWishlist
        cWishlist->>sWishlist: getWishlist(userId)
        activate sWishlist
        sWishlist->>DB: query produk wishlist user
        activate DB
        DB-->>sWishlist: daftar produk
        deactivate DB
        sWishlist-->>cWishlist: daftar produk
        deactivate sWishlist
        cWishlist-->>vProduct: daftar produk
        deactivate cWishlist
        vProduct-->>Customer: daftar produk wishlist
        deactivate vProduct
    end
```

Gambar 3.101b merupakan sequence diagram dari mengelola wishlist. Penambahan/penghapusan bersifat toggle melalui addWishlist (POST /wishlist) dan removeWishlist (DELETE /wishlist/:productId), sedangkan daftar wishlist diambil melalui getWishlist (GET /wishlist). *(Fitur baru: modul Wishlist.)*

---

## 52. Sequence Diagram: Melaporkan Ulasan (Customer) (BARU)

```mermaid
sequenceDiagram
    actor Customer
    participant vReviewCard
    participant cReviewReport
    participant sReviewReport
    participant DB

    Customer->>vReviewCard: memilih Laporkan, alasan, dan catatan
    activate vReviewCard
    vReviewCard->>cReviewReport: reportReview(reviewId, reason, note)
    activate cReviewReport
    cReviewReport->>sReviewReport: reportReview(userId, reviewId, reason, note)
    activate sReviewReport
    sReviewReport->>DB: cek apakah user sudah melaporkan ulasan ini
    activate DB
    DB-->>sReviewReport: status laporan
    deactivate DB
    alt sudah pernah melapor
        sReviewReport-->>cReviewReport: tolak (duplikat)
        cReviewReport-->>vReviewCard: pesan sudah dilaporkan
        vReviewCard-->>Customer: pesan sudah dilaporkan
    else laporan valid
        sReviewReport->>DB: simpan laporan ulasan
        activate DB
        DB-->>sReviewReport: success
        deactivate DB
        sReviewReport-->>cReviewReport: success
        cReviewReport-->>vReviewCard: success
        vReviewCard-->>Customer: notifikasi laporan terkirim
    end
    deactivate sReviewReport
    deactivate cReviewReport
    deactivate vReviewCard
```

Gambar 3.101c merupakan sequence diagram dari melaporkan ulasan. Melalui reportReview (POST /review-reports), sReviewReport memeriksa duplikasi agar satu customer tidak melaporkan ulasan yang sama berulang, lalu menyimpan laporan untuk ditinjau admin. *(Fitur baru: modul Laporan Ulasan.)*

---

## 53. Sequence Diagram: Melihat Retur Pesanan (Customer) (BARU)

```mermaid
sequenceDiagram
    actor Customer
    participant vOrderDetail
    participant cReturn
    participant sReturn
    participant DB

    Customer->>vOrderDetail: membuka detail pesanan
    activate vOrderDetail
    vOrderDetail->>cReturn: getReturnsByOrderId(orderId)
    activate cReturn
    cReturn->>sReturn: getReturnsByOrderId(orderId, userId, role)
    activate sReturn
    sReturn->>DB: validasi kepemilikan + query retur pesanan
    activate DB
    DB-->>sReturn: daftar retur (jumlah, alasan, foto, status)
    deactivate DB
    sReturn-->>cReturn: daftar retur
    deactivate sReturn
    cReturn-->>vOrderDetail: daftar retur
    deactivate cReturn
    vOrderDetail-->>Customer: info cara retur + daftar retur pesanan
    deactivate vOrderDetail
```

Gambar 3.101d merupakan sequence diagram dari melihat retur pesanan. Pada detail pesanan, vOrderDetail memanggil getReturnsByOrderId (GET /returns/by-order/:orderId); sReturn memvalidasi bahwa pesanan milik customer yang bersangkutan, lalu mengembalikan daftar catatan retur (jumlah, alasan, foto, status penggantian). *(Fitur baru: modul Retur, sisi customer.)*

---

## 54. Sequence Diagram: Mengelola Retur Barang (Admin) (BARU)

```mermaid
sequenceDiagram
    actor Admin
    participant vReturns
    participant cReturn
    participant sReturn
    participant Cloudinary
    participant DB

    Note over Admin,DB: Prasyarat (offline): customer datang ke toko membawa barang,<br/>admin memeriksa kondisi fisik barang
    alt mencatat retur baru
        Admin->>vReturns: memilih item pesanan, isi jumlah/alasan/resolusi, unggah foto
        activate vReturns
        vReturns->>cReturn: createReturn(form-data)
        activate cReturn
        cReturn->>sReturn: createReturn(userId, body, file)
        activate sReturn
        sReturn->>Cloudinary: upload foto barang
        activate Cloudinary
        Cloudinary-->>sReturn: URL foto
        deactivate Cloudinary
        sReturn->>DB: simpan data retur (qty, alasan, resolusi, foto), stok belum berubah
        activate DB
        DB-->>sReturn: success store
        deactivate DB
        sReturn-->>cReturn: data retur
        deactivate sReturn
        cReturn-->>vReturns: success
        deactivate cReturn
        vReturns-->>Admin: notifikasi retur tercatat
        deactivate vReturns
    else menandai sudah diganti
        Admin->>vReturns: menekan Tandai Sudah Diganti
        activate vReturns
        vReturns->>cReturn: markAsReplaced(id)
        activate cReturn
        cReturn->>sReturn: markAsReplaced(userId, id, body)
        activate sReturn
        sReturn->>DB: update status retur replaced dan kembalikan stok produk
        activate DB
        DB-->>sReturn: success
        deactivate DB
        sReturn-->>cReturn: success
        deactivate sReturn
        cReturn-->>vReturns: success
        deactivate cReturn
        vReturns-->>Admin: status retur diperbarui
        deactivate vReturns
    end
```

Gambar 3.101e merupakan sequence diagram dari mengelola retur oleh admin. Setelah customer datang ke toko membawa barang dan barang diperiksa (proses offline), admin mencatat retur melalui createReturn (POST /returns, multipart, foto ke Cloudinary) dengan jumlah, alasan, dan resolusi (Tukar Barang atau Uang Kembali) — saat ini stok belum berubah. Saat admin menandai retur sebagai sudah diganti melalui markAsReplaced (PUT /returns/:id/replace), sistem memperbarui status menjadi replaced dan mengembalikan stok produk. *(Fitur baru: modul Retur, sisi admin.)*

---

## 55. Sequence Diagram: Mengelola Laporan Ulasan & Visibilitas (Admin) (BARU)

```mermaid
sequenceDiagram
    actor Admin
    participant vReviewReports
    participant cReviewReport
    participant sReviewReport
    participant DB

    Admin->>vReviewReports: membuka daftar laporan ulasan
    activate vReviewReports
    vReviewReports->>cReviewReport: getAllReports()
    activate cReviewReport
    cReviewReport->>sReviewReport: getAllReports()
    activate sReviewReport
    sReviewReport->>DB: query ulasan yang dilaporkan
    activate DB
    DB-->>sReviewReport: daftar laporan
    deactivate DB
    sReviewReport-->>cReviewReport: daftar laporan
    deactivate sReviewReport
    cReviewReport-->>vReviewReports: daftar laporan
    deactivate cReviewReport
    vReviewReports-->>Admin: menampilkan daftar ulasan dilaporkan
    deactivate vReviewReports
    alt sembunyikan atau tampilkan ulasan
        Admin->>vReviewReports: mengatur visibilitas ulasan
        activate vReviewReports
        vReviewReports->>cReviewReport: setReviewVisibility(reviewId, isHidden)
        activate cReviewReport
        cReviewReport->>sReviewReport: setReviewVisibility(userId, reviewId, isHidden)
        activate sReviewReport
        sReviewReport->>DB: update isHidden ulasan
        activate DB
        DB-->>sReviewReport: success
        deactivate DB
        sReviewReport-->>cReviewReport: success
        deactivate sReviewReport
        cReviewReport-->>vReviewReports: success
        deactivate cReviewReport
        vReviewReports-->>Admin: visibilitas ulasan diperbarui
        deactivate vReviewReports
    else abaikan laporan
        Admin->>vReviewReports: menekan Abaikan Laporan
        activate vReviewReports
        vReviewReports->>cReviewReport: dismissReportsForReview(reviewId)
        activate cReviewReport
        cReviewReport->>sReviewReport: dismissReportsForReview(reviewId)
        activate sReviewReport
        sReviewReport->>DB: hapus laporan untuk ulasan tsb
        activate DB
        DB-->>sReviewReport: success
        deactivate DB
        sReviewReport-->>cReviewReport: success
        deactivate sReviewReport
        cReviewReport-->>vReviewReports: success
        deactivate cReviewReport
        vReviewReports-->>Admin: laporan diabaikan
        deactivate vReviewReports
    end
```

Gambar 3.101f merupakan sequence diagram dari moderasi ulasan oleh admin. Admin meninjau daftar ulasan yang dilaporkan (getAllReports), lalu dapat menyembunyikan/menampilkan ulasan melalui setReviewVisibility (PATCH .../visibility) atau mengabaikan laporan melalui dismissReportsForReview (DELETE). *(Fitur baru: moderasi ulasan oleh admin.)*
