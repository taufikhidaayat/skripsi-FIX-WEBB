# CLASS DIAGRAM - SISTEM E-COMMERCE

Dalam sistem e-commerce ini, class diagram digunakan untuk menggambarkan struktur sistem yang terdiri dari berbagai class dan hubungan antar class tersebut. Diagram ini membantu dalam merancang objek-objek yang akan digunakan dalam sistem serta interaksi antar objek tersebut. Di dalam sistem ini, terdapat beberapa class utama yang berperan dalam pengelolaan toko dan transaksi sebagai berikut.

a. users, yang berfungsi untuk mengelola informasi akun pelanggan maupun admin, seperti data pribadi, preferensi bahasa, status verifikasi, serta kemampuan untuk melakukan registrasi, login, verifikasi email, reset kata sandi, dan pembaruan profil.

b. userAddresses, yang berfungsi untuk menyimpan daftar alamat pengiriman milik pelanggan, termasuk kemampuan untuk menambah, mengubah, menghapus, dan mengatur alamat sebagai default pengiriman.

c. products, yang berfungsi untuk mengelola data produk yang dijual, termasuk informasi harga reguler, harga diskon, harga grosir, stok, berat, dan kode produk, serta kemampuan untuk memperbarui stok dan menghitung harga berdasarkan kuantitas pembelian.

d. categories, yang berfungsi untuk menyimpan data kategori produk sebagai pengelompokan produk berdasarkan jenisnya, termasuk kemampuan untuk menambah, mengubah, dan menghapus kategori.

e. brands, yang berfungsi untuk menyimpan data brand atau merek produk beserta logo, termasuk kemampuan untuk menambah, mengubah, dan menghapus data brand.

f. cartItems, yang berfungsi untuk menyimpan data item yang ditambahkan pelanggan ke keranjang belanja sebelum melakukan pemesanan, termasuk kuantitas dan tipe harga yang digunakan.

g. orders, yang berfungsi untuk menyimpan data transaksi pesanan pelanggan secara lengkap, termasuk informasi tipe pesanan, metode pembayaran, status pesanan, data pengiriman, diskon pembelian pertama, serta kemampuan untuk memperbarui status pesanan di setiap tahapan prosesnya.

h. orderItems, yang berfungsi untuk menyimpan snapshot data produk pada saat pesanan dibuat, meliputi nama produk, harga saat pemesanan, kuantitas, subtotal, dan status ulasan produk.

i. orderHistories, yang berfungsi untuk mencatat riwayat perubahan status pesanan secara kronologis, termasuk informasi status, catatan, dan waktu perubahan tersebut terjadi.

j. payments, yang berfungsi untuk mengelola data pembayaran dari setiap pesanan, termasuk kemampuan untuk memverifikasi atau menolak bukti pembayaran yang diunggah oleh pelanggan.

k. productRatings, yang berfungsi untuk menyimpan data ulasan dan rating yang diberikan pelanggan terhadap produk setelah pesanan selesai, termasuk nilai bintang, komentar, dan status publikasi ulasan.

l. bankAccounts, yang berfungsi untuk menyimpan data rekening bank dan QRIS yang digunakan sebagai metode penerimaan pembayaran toko, termasuk kemampuan untuk menambah, mengubah, dan menghapus data rekening.

m. media, yang berfungsi untuk menyimpan data berkas media seperti gambar banner yang digunakan pada halaman beranda aplikasi pelanggan, termasuk informasi urutan tampil dan tautan yang dituju.

n. storeSettings, yang berfungsi untuk menyimpan konfigurasi operasional toko, seperti nama toko, koordinat lokasi, batas radius pengiriman, minimum pembelian untuk pengiriman, serta pengaturan diskon pembelian pertama.

o. announcements, yang berfungsi untuk mengelola pengumuman yang ditampilkan pada halaman beranda aplikasi pelanggan, termasuk kemampuan untuk mengatur periode aktif pengumuman.

p. distributors, yang berfungsi untuk mencatat data transaksi pembayaran kepada distributor sebagai bagian dari pencatatan keuangan operasional toko.

q. expenses, yang berfungsi untuk mencatat data pengeluaran operasional toko, termasuk informasi nama pengeluaran, kuantitas, harga satuan, total harga, dan tanggal transaksi.

> Salin kode Mermaid di bawah ke draw.io melalui: Extras > Edit Diagram > pilih Mermaid

```mermaid
classDiagram
    class users {
        -String id
        -String name
        -String email
        -String password
        -String role
        -String phone
        -String gender
        -String address
        -DateTime birthDate
        -String profileImageUrl
        -String languagePreference
        -Boolean isActive
        -Boolean isVerified
        -String verificationToken
        -String resetToken
        -DateTime lastLoginAt
        -Float latitude
        -Float longitude

        +register()
        +login(email String, password String)
        +verifyEmail()
        +resetPassword(token String, password String)
        +updateProfile(user users)
        +changePassword(oldPassword String, newPassword String)
        +updateAvatar(file File)
        +logout()
    }

    class userAddresses {
        -String id
        -String userId
        -String label
        -String recipientName
        -String phone
        -String address
        -Float latitude
        -Float longitude
        -Boolean isDefault

        +indexAddress()
        +storeAddress(address userAddresses)
        +updateAddress(address userAddresses)
        +destroyAddress()
        +setAsDefault()
    }

    class products {
        -String id
        -String name
        -String description
        -Float price
        -Float discountPrice
        -Float discountPercentage
        -Float bulkDiscountPrice
        -Int minQuantityForDiscount
        -Boolean bulkDiscountEnabled
        -Int stock
        -String imageUrl
        -String unit
        -String code
        -Float averageRating
        -Int ratingCount
        -Float weight
        -String weightUnit
        -Decimal purchasePrice
        -String categoryId
        -String brandId

        +indexProduct()
        +storeProduct(product products)
        +showProduct()
        +updateProduct(product products)
        +destroyProduct()
        +updateStock(quantity Int)
        +calculatePrice(quantity Int)
        +updateRating()
    }

    class categories {
        -String id
        -String name
        -String description

        +indexCategory()
        +storeCategory(category categories)
        +showCategory()
        +updateCategory(category categories)
        +destroyCategory()
    }

    class brands {
        -String id
        -String name
        -String description
        -String logoUrl

        +indexBrand()
        +storeBrand(brand brands)
        +showBrand()
        +updateBrand(brand brands)
        +destroyBrand()
    }

    class cartItems {
        -String id
        -String userId
        -String productId
        -Int quantity
        -String priceType

        +indexCart()
        +storeCart(item cartItems)
        +updateCart(item cartItems)
        +destroyCart()
        +getSubtotal()
    }

    class orders {
        -String id
        -String orderId
        -String userId
        -String orderStatus
        -String paymentStatus
        -String paymentMethod
        -Decimal totalPrice
        -Decimal amountPaid
        -String orderType
        -String deliveryAddress
        -String deliveryPhone
        -String deliveryNotes
        -Float deliveryDistance
        -String deliveryProofUrl
        -Boolean firstPurchaseDiscount
        -Float discountPercent
        -Decimal discountAmount
        -String note

        +indexOrder()
        +storeOrder(order orders)
        +showOrder()
        +cancelOrder()
        +markAsProcessing()
        +markAsReadyForPickup()
        +markAsOnDelivery()
        +markAsDelivered(proofFile File)
        +markAsDone()
        +addHistory(status String)
    }

    class orderItems {
        -String id
        -String orderId
        -String productId
        -Int quantity
        -Decimal subtotal
        -String productName
        -Decimal priceAtOrder
        -String priceType
        -String productImageUrl
        -Boolean isReviewed
    }

    class orderHistories {
        -String id
        -String orderId
        -String status
        -String notes
        -DateTime changedAt
        -String createdBy
    }

    class payments {
        -String id
        -String orderId
        -String paymentStatus
        -String paymentProof
        -String transactionId
        -DateTime paidAt

        +verifyPayment()
        +rejectPayment()
        +uploadProof(file File)
        +updatePaymentMethod(method String)
    }

    class productRatings {
        -String id
        -String productId
        -String userId
        -String orderItemId
        -Int rating
        -String comment
        -Boolean isPublic

        +storeRating(rating productRatings)
        +updateRating(rating productRatings)
        +indexRating()
    }

    class bankAccounts {
        -String id
        -String bankName
        -String bankAccountNumber
        -String accountHolder
        -Boolean isActive
        -String qrisMediaId

        +indexBankAccount()
        +storeBankAccount(account bankAccounts)
        +updateBankAccount(account bankAccounts)
        +destroyBankAccount()
    }

    class media {
        -String id
        -String name
        -String mediaType
        -String url
        -String description
        -Int sequence
        -String linkType
        -String linkValue

        +indexMedia()
        +storeMedia(file File)
        +showMedia()
        +updateMedia(media media)
        +destroyMedia()
    }

    class storeSettings {
        -String id
        -String storeName
        -String storeAddress
        -Float storeLatitude
        -Float storeLongitude
        -Float maxDeliveryRadius
        -Float minPurchaseDelivery
        -Boolean firstPurchaseDiscountEnabled
        -Float firstPurchaseDiscountPercent

        +showSettings()
        +updateSettings(settings storeSettings)
        +validateDeliveryArea(lat Float, lng Float)
        +checkFirstPurchaseEligibility(userId String)
    }

    class announcements {
        -String id
        -String title
        -String content
        -Boolean isActive
        -DateTime startDate
        -DateTime endDate

        +indexAnnouncement()
        +storeAnnouncement(announcement announcements)
        +updateAnnouncement(announcement announcements)
        +destroyAnnouncement()
    }

    class distributors {
        -String id
        -String name
        -DateTime transactionDate
        -Decimal amount
        -String note

        +indexDistributor()
        +storeDistributor(distributor distributors)
        +showDistributor()
        +updateDistributor(distributor distributors)
        +destroyDistributor()
    }

    class expenses {
        -String id
        -String name
        -Int quantity
        -Decimal unitPrice
        -Decimal totalPrice
        -DateTime transactionDate
        -String note

        +indexExpense()
        +storeExpense(expense expenses)
        +showExpense()
        +updateExpense(expense expenses)
        +destroyExpense()
    }

    %% Relationships
    users "1" --> "0..*" userAddresses : has
    users "1" --> "0..*" cartItems : has
    users "1" --> "0..*" orders : places
    users "1" --> "0..*" productRatings : writes

    categories "1" --> "0..*" products : categorizes
    brands "1" --> "0..*" products : owns

    products "1" --> "0..*" cartItems : added to
    products "1" --> "0..*" orderItems : included in
    products "1" --> "0..*" productRatings : receives

    orders "1" --> "1..*" orderItems : contains
    orders "1" --> "0..*" orderHistories : has
    orders "1" --> "0..1" payments : has

    orderItems "1" --> "0..1" productRatings : reviewed by

    bankAccounts "0..*" --> "0..1" media : uses QRIS

    users "1" --> "0..1" storeSettings : configures
    users "1" --> "0..*" announcements : manages
    users "1" --> "0..*" distributors : records
    users "1" --> "0..*" expenses : records
```
