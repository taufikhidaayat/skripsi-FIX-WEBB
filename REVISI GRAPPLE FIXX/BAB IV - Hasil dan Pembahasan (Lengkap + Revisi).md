# BAB IV HASIL DAN PEMBAHASAN

> **Catatan penyusunan (hapus saat final):**
> 1. Setiap penanda `[Gambar 4.x â€” â€¦]` adalah **placeholder tangkapan layar**. Ganti dengan *screenshot* sistem yang berjalan, lalu beri keterbangan "**Gambar 4.x** Nama Halaman" di bawahnya (sesuaikan penomoran berurutan seperti acuan).
> 2. Potongan **Modul Program** diambil **langsung dari kode sumber** sistem (`nest-ecommerce-service-main/src/...`). Sesuaikan nomor "Modul Program X" agar berurutan saat disalin ke Word.
> 3. Penomoran tabel (Tabel 4.x) menyesuaikan urutan pada dokumen skripsi Anda.
> 4. Untuk sub-bab **4.2 Hasil Pengujian**, sel "Ya/Tidak" pada *black box* dan seluruh angka *usability* (waktu, jumlah error, skor kuesioner) **wajib diisi dari pengujian nyata** bersama tester/partisipan â€” tidak boleh dikarang. Rumus, struktur tabel, dan skenario sudah disiapkan lengkap di bawah.

Bab ini menjelaskan hasil implementasi sistem yang telah dirancang pada penelitian, mulai dari proses pengkodean hingga pengujian sistem. Implementasi dilakukan sesuai dengan rancangan yang telah disusun pada bab sebelumnya sehingga menghasilkan sistem *e-commerce* berbasis web. Selanjutnya, dilakukan pengujian untuk memastikan bahwa sistem berjalan sesuai kebutuhan pengguna dan memenuhi tujuan penelitian. Pembahasan dalam bab ini akan menampilkan potongan kode, tampilan antarmuka, serta hasil pengujian sebagai dasar evaluasi keberhasilan sistem.

Sistem dikembangkan dengan arsitektur *headless*, yang terdiri atas tiga komponen utama: (1) aplikasi pelanggan berbasis **Next.js**, (2) aplikasi *Content Management System* (CMS) admin berbasis **Next.js**, dan (3) layanan *back-end* (API) berbasis **NestJS** yang terhubung ke basis data **PostgreSQL** melalui *ORM* **Prisma**. Seluruh logika bisnis utama (autentikasi, transaksi, pembayaran, poin, retur) berada pada layer *service* di sisi *back-end*, sehingga potongan **Modul Program** pada bab ini sebagian besar menampilkan operasi basis data (kueri Prisma) yang menjadi inti dari setiap fungsionalitas.

---

## 4.1 Hasil Pengembangan Sistem E-Commerce Berbasis Web

Sistem *e-commerce* berbasis web dikembangkan berdasarkan *wireframe* yang telah dibuat pada tahapan sebelumnya. Berikut merupakan hasil pengembangan sistem dari sisi pelanggan dan sisi admin.

### 4.1.1 Sistem Pelanggan

#### 1. Halaman Login

[Gambar 4.1 â€” Tangkapan layar Halaman Login Pelanggan]

Halaman *login* berfungsi sebagai pintu masuk autentikasi bagi pelanggan sebelum dapat mengakses fitur yang membutuhkan sesi, seperti keranjang, pemesanan, dan profil. Pada halaman ini disediakan dua kolom isian, yaitu "Email" dan "Kata Sandi", yang wajib diisi pelanggan untuk melakukan proses *login*. Setelah mengisi kedua kolom tersebut, pelanggan menekan tombol "Masuk" untuk memverifikasi kredensial. Di bagian bawah formulir terdapat tautan "Lupa Kata Sandi?" dan tombol "Daftar" untuk pelanggan yang belum memiliki akun. Proses *login* memvalidasi keaktifan akun (`isActive`), kecocokan kata sandi terenkripsi (*bcrypt*), serta status verifikasi email (`isVerified`); apabila ketiganya terpenuhi, sistem menerbitkan *token* JWT dan mengarahkan pelanggan ke halaman beranda.

**Modul Program 1** *Source Code* Halaman Login (Pelanggan) â€” `user/user.service.ts`

```typescript
async login(email: string, password: string) {
  loginUserSchema.parse({ email, password });

  const user = await this.prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    throw new HttpException(
      { status: STATUS_FAILURE, message: ERROR_MESSAGE_INVALID_CREDENTIALS },
      HttpStatus.UNAUTHORIZED,
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new HttpException(
      { status: STATUS_FAILURE, message: ERROR_MESSAGE_INVALID_CREDENTIALS },
      HttpStatus.UNAUTHORIZED,
    );
  }

  if (!user.isVerified) {
    throw new HttpException(
      { status: STATUS_FAILURE, message: 'Akun Anda belum diverifikasi...' },
      HttpStatus.FORBIDDEN,
    );
  }

  const token = this.authService.generateToken(user);
  return new BaseResponse({ status: STATUS_SUCCESS, data: { token: token.token } });
}
```

#### 2. Halaman Registrasi

[Gambar 4.2 â€” Tangkapan layar Halaman Registrasi Pelanggan]

Halaman registrasi berfungsi untuk pendaftaran akun baru. Pelanggan mengisi tujuh kolom yang terdiri atas nama lengkap, email, nomor telepon (wajib), kata sandi, konfirmasi kata sandi, tanggal lahir, dan jenis kelamin; terdapat pula pilihan preferensi bahasa yang bersifat opsional. Setelah mengisi formulir, pelanggan menekan tombol "Daftar". Sistem memeriksa keunikan email, mengenkripsi kata sandi menggunakan *bcrypt*, membuat *token* verifikasi (UUID) yang berlaku 24 jam, lalu mengirimkan email berisi tautan verifikasi. Pembuatan akun dan pengiriman email dibungkus dalam satu transaksi (`$transaction`) sehingga apabila pengiriman email gagal, data akun tidak akan tersimpan secara parsial. Setelah berhasil, sistem menampilkan modal sukses yang menginstruksikan pelanggan memeriksa email verifikasinya.

**Modul Program 2** *Source Code* Halaman Registrasi (Pelanggan) â€” `user/user.service.ts`

```typescript
return await this.prisma.$transaction(async (tx) => {
  const newUser = await tx.user.create({
    data: {
      name, email,
      password: hashedPassword,
      phone, birthDate: birthDateParsed, gender,
      profileImageUrl: '/images/default-profile.png',
      isVerified: false,
      verificationToken,
      verificationExpiresAt: expiresAt, // 24 jam
    },
  });

  const verifyUrl = `${process.env.FRONTEND_URL}/verify?token=${verificationToken}`;
  await this.emailService.sendVerificationEmail(email, verifyUrl);

  return { name: newUser.name, email: newUser.email, isVerified: newUser.isVerified };
});
```

#### 3. Halaman Verifikasi Email

[Gambar 4.3 â€” Tangkapan layar Halaman Verifikasi Email]

Halaman verifikasi email diakses pelanggan melalui tautan yang dikirim ke email saat registrasi. Saat tautan dibuka, sistem mencari pengguna berdasarkan *token* verifikasi, memeriksa apakah *token* masih berlaku (belum melewati `verificationExpiresAt`), kemudian menandai akun sebagai terverifikasi (`isVerified = true`) sekaligus menghapus *token*. Setelah berhasil, halaman menampilkan konfirmasi bahwa akun telah aktif beserta tombol menuju halaman *login*.

**Modul Program 3** *Source Code* Halaman Verifikasi Email â€” `user/user.service.ts`

```typescript
async verifyEmail(token: string) {
  const user = await this.prisma.user.findFirst({ where: { verificationToken: token } });
  if (!user) throw new HttpException({ message: 'Invalid or expired token' }, HttpStatus.BAD_REQUEST);

  if (user.verificationExpiresAt && user.verificationExpiresAt < new Date()) {
    throw new HttpException({ message: 'Verification token has expired' }, HttpStatus.BAD_REQUEST);
  }

  await this.prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, verificationToken: null, verificationExpiresAt: null },
  });
  return null;
}
```

#### 4. Halaman Reset Kata Sandi

[Gambar 4.4 â€” Tangkapan layar Halaman Lupa & Reset Kata Sandi]

Fitur reset kata sandi terdiri atas dua tahap. Tahap pertama, pelanggan memasukkan email pada formulir "Lupa Kata Sandi"; sistem mengirimkan email berisi tautan reset yang mengandung *token* dan berlaku selama **1 jam**. Tahap kedua, pelanggan membuka tautan tersebut, memasukkan kata sandi baru beserta konfirmasinya, lalu menekan "Simpan Kata Sandi Baru". Sistem memvalidasi keabsahan *token*, mengenkripsi kata sandi baru, memperbarui basis data, dan menghapus *token* reset agar tidak dapat dipakai ulang.

**Modul Program 4** *Source Code* Halaman Reset Kata Sandi â€” `user/user.service.ts`

```typescript
async resetPassword(token: string, newPassword: string) {
  const user = await this.prisma.user.findFirst({ where: { resetToken: token } });
  if (!user) throw new HttpException({ message: 'Invalid or expired token' }, HttpStatus.BAD_REQUEST);

  if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < new Date()) {
    throw new HttpException({ message: 'Reset token has expired' }, HttpStatus.BAD_REQUEST);
  }

  // Kata sandi baru tidak boleh sama dengan kata sandi lama
  const isSamePassword = await bcrypt.compare(newPassword, user.password);
  if (isSamePassword) throw new HttpException({ status: STATUS_FAILURE, message: 'New password cannot be the same as the old password' }, HttpStatus.BAD_REQUEST);

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await this.prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword, resetToken: null, resetTokenExpiresAt: null },
  });
  return null;
}
```

#### 5. Halaman Beranda

[Gambar 4.5 â€” Tangkapan layar Halaman Beranda Pelanggan]

Halaman beranda merupakan halaman pertama yang dilihat pelanggan saat membuka aplikasi. Halaman ini menampilkan *announcement bar*, *header* global, *navbar* beranda, *banner slider*, seksi kategori produk, daftar seluruh produk aktif, seksi *brand*, dan FAQ. *Header* global memuat kolom pencarian, ikon keranjang, pil Poin, dan menu profil; komponen ini tersedia di seluruh halaman aplikasi. *Navbar* beranda berfungsi sebagai pintasan (*shortcut*) yang menggulir layar ke seksi-seksi tertentu pada halaman beranda (kategori, produk, *brand*, FAQ). Data ditampilkan secara dinamis dari basis data: seluruh produk aktif (tanpa filter unggulan), kategori, *brand*, *banner* yang masih berlaku, serta pengumuman terjadwal. Komponen utama beranda memuat data melalui kueri produk dengan paginasi dan filter (lihat Modul Program pada Halaman Daftar Produk).

**Modul Program 5** *Source Code* Halaman Beranda (Banner & Konten Dinamis) — `media/media.service.ts`

```typescript
// Mengambil banner aktif untuk slider beranda,
// diurutkan sesuai urutan tampil (sequence)
async getMedia(query: { mediaType?: string }) {
  const medias = await this.prisma.media.findMany({
    where: { ...(query.mediaType && { mediaType: query.mediaType }) },
    orderBy: { sequence: 'asc' },
  });

  return medias.map((media) => ({
    ...media,
    path: generatePath(media.linkType, media.linkValue),
  }));
}
```
#### 6. Halaman Daftar Produk

[Gambar 4.6 â€” Tangkapan layar Halaman Daftar Produk dengan Filter]

Halaman daftar produk menampilkan seluruh produk yang dapat difilter berdasarkan kategori, *brand*, dan rentang harga, serta dapat dicari melalui kolom pencarian. Sistem menggunakan pencarian *forgiving* (kombinasi *token matching* dan *fuzzy trigram*) sehingga tetap menemukan produk meski terdapat salah ketik. Hasil ditampilkan dengan paginasi dan dapat diurutkan. Modul Program berikut menampilkan inti penyusunan filter harga dan pencarian pada *service* produk.

**Modul Program 6** *Source Code* Halaman Daftar Produk â€” `product/product.service.ts`

```typescript
let priceFilter: Prisma.ProductWhereInput = {};
if (priceRange === 'under-10000')        priceFilter = { price: { lt: 10000 } };
else if (priceRange === '10000-50000')   priceFilter = { price: { gte: 10000, lte: 50000 } };
else if (priceRange === '50000-100000')  priceFilter = { price: { gte: 50000, lte: 100000 } };
else if (priceRange === 'above-100000')  priceFilter = { price: { gt: 100000 } };

let searchFilter: Prisma.ProductWhereInput = {};
if (search && search.trim()) {
  // Pencarian forgiving: exact â†’ contains â†’ fuzzy trigram, urut relevansi
  const orderedIds = await this.searchProductIds(search);
  searchFilter = { id: { in: orderedIds } };
}

const where: Prisma.ProductWhereInput = {
  AND: [
    searchFilter,
    priceFilter,
    category ? { category: { name: category } } : {},
    brand ? { brand: { name: brand } } : {},
  ],
};

const products = await this.prisma.product.findMany({
  where, skip, take,
  orderBy: { [sortField]: sortOrder },
  include: { category: true, brand: true },
});
```

#### 7. Halaman Detail Produk

[Gambar 4.7 â€” Tangkapan layar Halaman Detail Produk]

Halaman detail produk menampilkan gambar produk, nama, harga, informasi diskon, harga grosir (jika ada), stok tersedia, *rating*, deskripsi, tombol "Tambah ke Keranjang", tombol *wishlist* (â™¥), serta seksi ulasan di bagian bawah. Setiap kali halaman dibuka oleh pelanggan yang *login*, sistem mencatat aktivitas tersebut ke tabel `trx_product_views` untuk keperluan rekomendasi produk. Modul Program berikut menampilkan pencatatan riwayat lihat produk.

**Modul Program 7** *Source Code* Halaman Detail Produk (Pencatatan Lihat) â€” `product/product.service.ts`

```typescript
async recordProductView(userId: string, productId: string) {
  try {
    const product = await this.prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return { recorded: false };

    // Dedupe via upsert: satu baris per (user, produk), viewedAt diperbarui
    await this.prisma.productView.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: { viewedAt: new Date() },
    });
    return { recorded: true };
  } catch {
    return { recorded: false };
  }
}
```

#### 8. Modal Keranjang

[Gambar 4.8 â€” Tangkapan layar Modal Keranjang]

Modal keranjang menampilkan seluruh item yang telah ditambahkan pelanggan beserta total harga. Pelanggan dapat mengubah kuantitas tiap item menggunakan tombol tambah (+)/kurang (âˆ’) atau menghapus item. Saat kuantitas diubah, sistem otomatis menentukan tipe harga: apabila kuantitas mencapai ambang minimum grosir (`minQuantityForDiscount`), harga berubah menjadi harga grosir (`WHOLESALE`); jika tidak, tetap harga reguler (`REGULAR`). Penambahan produk yang sudah ada di keranjang akan menambah kuantitasnya, bukan membuat baris baru.

**Modul Program 8** *Source Code* Modal Keranjang (Update Kuantitas) â€” `cart/cart.service.ts`

```typescript
async updateCart(id: string, userId: string, data: { quantity: number }) {
  const cartItem = await this.prisma.cartItem.findUnique({ where: { id }, select: { productId: true, userId: true } });
  if (!cartItem || cartItem.userId !== userId) throw new Error('Unauthorized or cart item not found');

  const product = await this.prisma.product.findUnique({
    where: { id: cartItem.productId }, select: { minQuantityForDiscount: true },
  });

  const priceType =
    data.quantity < (product.minQuantityForDiscount || 0) ? 'REGULAR' : 'WHOLESALE';

  return this.prisma.cartItem.update({ where: { id }, data: { ...data, priceType } });
}
```

#### 9. Tipe Pesanan dan Checkout

[Gambar 4.9 â€” Tangkapan layar Pemilihan Tipe Pesanan & Checkout]

Sebelum *checkout*, pelanggan memilih tipe pesanan: "Ambil di Toko (*Pickup*)" atau "Pengiriman (*Delivery*)". Pada tipe *delivery*, pelanggan memilih alamat tersimpan dan sistem menghitung kelayakan pengiriman berdasarkan jarak serta minimum pembelian. Apabila pelanggan belum pernah melakukan pembelian sebelumnya, sistem secara otomatis menerapkan **diskon pembelian pertama** sesuai persentase yang dikonfigurasi admin pada pengaturan toko. Setelah memilih metode pembayaran dan menekan "*Checkout*", sistem membuat pesanan baru. Proses pembuatan pesanan dibungkus dalam satu transaksi yang: (1) mengurangi stok secara atomik dengan pengecekan ketersediaan, (2) membangkitkan **kode unik harian** sebagai pembeda nominal transfer — kode unik ini hanya diberlakukan untuk metode pembayaran transfer bank (*BANK_TRANSFER*) dan QRIS, sedangkan metode POS tidak menggunakan kode unik, (3) membuat *record* pesanan beserta *order item*, riwayat status, dan *record* pembayaran, serta (4) memotong poin apabila pelanggan menukar poin saat *checkout*.

**Modul Program 9** *Source Code* Checkout / Membuat Pesanan â€” `order/order.service.ts`

```typescript
const newOrder = await this.prisma.$transaction(async (tx) => {
  // 1. Pengurangan stok atomik (gagal bila stok kurang)
  for (const deduction of stockDeductions) {
    const result = await tx.product.updateMany({
      where: { id: deduction.productId, stock: { gte: deduction.quantity } },
      data: { stock: { decrement: deduction.quantity } },
    });
    if (result.count === 0) throw new Error(ORDER_MESSAGE.STOCK.INSUFFICIENT /* ... */);
  }

  // 2. Kode unik harian sebagai pembeda nominal transfer
  const uniqueCode = await this.generateDailyUniqueCode(tx, totalPrice);

  // 3. Buat pesanan + item + histori + record pembayaran
  const createdOrder = await tx.order.create({
    data: {
      userId: data.userId,
      orderStatus: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
      paymentMethod: data.paymentMethod,
      totalPrice: totalPrice + uniqueCode,
      uniqueCode,
      orderId: generateId('ORD'),
      orderType,
      pointsRedeemed,
      items: { create: orderItems },
      histories: { create: { status: OrderStatus.PENDING, createdBy: data.userId } },
      payment: { create: { paymentStatus: PaymentStatus.UNPAID } },
    },
    include: { items: true, histories: true, payment: true },
  });

  // 4. Potong poin bila ditukar saat checkout
  if (pointsRedeemed > 0) { /* validasi saldo & catat trx poin REDEEM_ORDER */ }

  return createdOrder;
}, { timeout: 15000, maxWait: 5000 });
```

#### 10. Halaman Daftar Pesanan

[Gambar 4.10 â€” Tangkapan layar Halaman Daftar Pesanan]

Halaman daftar pesanan menampilkan kartu-kartu pesanan milik pelanggan yang memuat informasi ringkas: ID pesanan, tanggal, status, dan total harga. Halaman ini menggunakan struktur **tab status** sehingga pesanan dikelompokkan berdasarkan statusnya. Tab yang tersedia antara lain: Menunggu Pembayaran, Lunas, Diproses, Dikirim (menggabungkan status *SHIPPED*, *ON_DELIVERY*, dan *READY_FOR_PICKUP*), Selesai (menggabungkan status *COMPLETED* dan *DELIVERED*), serta Dibatalkan. Pesanan pada setiap tab diambil berdasarkan `userId` pelanggan yang sedang *login*, diurutkan dari yang paling baru diperbarui, dan mendukung paginasi. Setiap kartu dapat ditekan untuk membuka halaman detail pesanan.

**Modul Program 10** *Source Code* Halaman Daftar Pesanan (Pelanggan) — `order/order.service.ts`

```typescript
// Mengambil daftar pesanan milik pelanggan, difilter per tab status + paginasi
async getAllOrdersByUserId(
  userId: string,
  query: { page?: number; limit?: number; status?: OrderStatus },
) {
  const { page = 1, limit = 10, status = OrderStatus.PENDING } = query;
  const whereCondition: any = { userId, orderStatus: status };

  const totalItems = await this.prisma.order.count({ where: whereCondition });

  const orders = await this.prisma.order.findMany({
    take: limit,
    skip: (page - 1) * limit,
    orderBy: { updatedAt: 'desc' },
    where: whereCondition,
    include: { items: { include: { productRating: true } } },
  });

  return new BaseResponse({ status: STATUS_SUCCESS, data: { orders, totalItems } });
}
```
#### 11. Halaman Detail Pesanan

[Gambar 4.11 â€” Tangkapan layar Halaman Detail Pesanan]

Halaman detail pesanan menampilkan alur status pesanan, informasi pesanan, informasi pembayaran, ringkasan pesanan, dan riwayat perubahan status. Dari halaman ini pelanggan dapat melengkapi pembayaran, mengubah metode pembayaran, membatalkan pesanan (selama belum dibayar), serta memberi ulasan (untuk pesanan selesai). Modul Program berikut menampilkan pengambilan detail pesanan beserta relasinya.

**Modul Program 11** *Source Code* Detail Pesanan â€” `order/order.service.ts`

```typescript
async getOrderById(user: JwtPayload, id: string) {
  getOrderByIdSchema.parse({ id });
  const userId = user.sub;

  const order = await this.prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: true,
          productRating: {
            where: { userId },
            select: { id: true, rating: true, comment: true, isPublic: true, pointsAwarded: true, editCount: true },
          },
        },
      },
      payment: true,
      histories: true,
    },
  });

  if (!order) throw new Error(ERROR_CODE_DATA_NOT_FOUND);
  if (order.userId !== user.sub && user.role !== RoleUser.ADMIN) throw new Error('Unauthorized access to this order.');

  // Pesanan PENDING/UNPAID yang melewati 24 jam otomatis dianggap kedaluwarsa (stok dikembalikan)
  // ...
  return order;
}
```

#### 12. Modal Unggah Bukti Pembayaran

[Gambar 4.12 â€” Tangkapan layar Modal Bukti Pembayaran]

Pada pesanan berstatus menunggu pembayaran, pelanggan menekan "Lengkapi Pembayaran" untuk membuka modal yang menampilkan informasi rekening tujuan atau kode QRIS beserta nominal (termasuk kode unik). Pelanggan mengunggah foto bukti pembayaran melalui area unggah, lalu menekan "Kirim Bukti Pembayaran". Sistem menyimpan berkas bukti (Cloudinary) dan memperbarui status pembayaran menjadi menunggu konfirmasi admin.

**Modul Program 12** *Source Code* Unggah Bukti Pembayaran â€” `payment/payment.service.ts`

```typescript
async createPayment(userId: string, data: { orderId: string }, file: Express.Multer.File) {
  createPaymentSchema.parse(data);

  // Tolak bukti ganda untuk order yang sama
  const existingPayment = await this.prisma.payment.findUnique({
    where: { orderId: data.orderId }, select: { paymentStatus: true },
  });
  if (!existingPayment) throw new NotFoundException(PAYMENT_MESSAGE.FAILURE.NOT_FOUND);
  if (existingPayment.paymentStatus === PaymentStatus.PENDING) throw new HttpException({ message: PAYMENT_MESSAGE.FAILURE.ALREADY_SUBMITTED }, HttpStatus.CONFLICT);
  if (existingPayment.paymentStatus === PaymentStatus.CONFIRMED) throw new HttpException({ message: PAYMENT_MESSAGE.FAILURE.ALREADY_PAID }, HttpStatus.CONFLICT);

  const transactionId = generateId('TRX');
  let paymentProof = '';
  if (file) paymentProof = await this.cloudinaryService.uploadAndValidateImage(file);

  return this.prisma.$transaction(async (tx) => {
    const updatedPayment = await tx.payment.update({
      where: { orderId: data.orderId },
      data: {
        paymentProof, paymentStatus: PaymentStatus.PENDING, transactionId,
        order: { update: { paymentStatus: PaymentStatus.PENDING } },
      },
      include: { order: true },
    });
    await tx.orderHistory.create({ data: { orderId: data.orderId, status: PaymentStatus.PENDING, notes: 'Verify payment proof', createdBy: userId } });
    return updatedPayment;
  });
}
```

#### 13. Mengubah Metode Pembayaran

[Gambar 4.13 â€” Tangkapan layar Ganti Metode Pembayaran]

Pada pesanan yang belum dibayar, pelanggan dapat mengganti metode pembayaran (mis. dari Transfer Bank ke QRIS). Sistem memvalidasi kepemilikan pesanan, menolak metode POS (khusus transaksi di toko), membatasi pergantian maksimal **3 kali** dengan **jeda 5 menit** antar pergantian, lalu memperbarui metode pembayaran dan menambah penghitung `paymentMethodUpdateCount`.

**Modul Program 13** *Source Code* Ganti Metode Pembayaran â€” `order/order.service.ts`

```typescript
async updatePaymentMethod(userId: string, id: string, body: { paymentMethod: PaymentMethod }) {
  updateOrderSchema.parse({ id });

  const order = await this.prisma.order.findUnique({
    where: { id },
    select: { userId: true, updatedAt: true, paymentMethodUpdateCount: true, paymentMethod: true },
  });
  if (!order) throw new Error('Order not found');
  if (order.userId !== userId) throw new Error('Unauthorized access to this order');
  if (body.paymentMethod === PaymentMethod.POS) throw new Error('POS payment method is only available for in-store transactions.');
  if (order.paymentMethod === body.paymentMethod) throw new Error('Payment method is the same as current');
  if (order.paymentMethodUpdateCount >= 3) throw new Error('Maximum payment method updates reached (3 times)');

  // Jeda 5 menit antar pergantian
  if (order.paymentMethodUpdateCount > 0) {
    const diffMs = Date.now() - order.updatedAt.getTime();
    if (diffMs < 5 * 60 * 1000) throw new Error('You can update your payment method again in ...');
  }

  return this.prisma.order.update({
    where: { id },
    data: { paymentMethod: body.paymentMethod, paymentMethodUpdateCount: order.paymentMethodUpdateCount + 1 },
  });
}
```

#### 14. Memberikan Ulasan Produk

[Gambar 4.14 â€” Tangkapan layar Modal Beri Ulasan]

Pada pesanan berstatus selesai, pelanggan dapat memberi ulasan berupa *rating* bintang (1–5) dan komentar untuk tiap produk. Sistem memastikan pelanggan hanya dapat mengulas produk yang benar-benar dibelinya, membatasi penyuntingan ulasan maksimal satu kali (`editCount`), memperbarui rata-rata *rating* produk, serta **memberikan poin loyalitas** sebesar 1% dari nilai item apabila komentar memenuhi panjang minimum **10 karakter**. Poin hanya diberikan untuk **ulasan baru**; apabila pelanggan menyunting ulasan yang sudah ada, sistem tidak memberikan poin tambahan. Seluruh operasi ini berjalan dalam satu transaksi dengan *timeout* diperpanjang karena melibatkan banyak operasi berurutan.

**Modul Program 14** *Source Code* Memberikan Ulasan + Poin â€” `product/product.service.ts`

```typescript
return this.prisma.$transaction(async (prisma) => {
  // Validasi: hanya boleh mengulas produk yang dibeli & sudah selesai
  const orderItem = await prisma.orderItem.findFirst({
    where: { id: orderItemId, productId, order: { userId, orderStatus: { in: this.FINISHED_ORDER_STATUSES } } },
  });
  if (!orderItem) throw new BadRequestException('You can only rate products you have purchased');

  const existing = await prisma.productRating.findFirst({ where: { productId, userId, orderItemId: orderItem.id } });

  let ratingRecord;
  if (existing) {
    if (existing.editCount >= 1) throw new BadRequestException('Ulasan sudah pernah di-edit');
    ratingRecord = await prisma.productRating.update({
      where: { id: existing.id },
      data: { rating, comment, isPublic, editCount: { increment: 1 } },
    });
  } else {
    ratingRecord = await prisma.productRating.create({
      data: { userId, productId, orderItemId: orderItem.id, rating, comment, isPublic },
    });
  }

  // Perbarui agregat rating produk
  const aggregate = await prisma.productRating.aggregate({ where: { productId }, _avg: { rating: true }, _count: { rating: true } });
  await prisma.product.update({ where: { id: productId }, data: { averageRating: aggregate._avg.rating ?? 0, ratingCount: aggregate._count.rating } });

  // Berikan poin (1% nilai item) bila komentar memenuhi panjang minimum
  const pointsAwarded = await this.pointService.awardReviewPoints(prisma, { userId, productRatingId: ratingRecord.id, orderItemId: orderItem.id, orderId: orderItem.orderId, comment });
  return { success: true, pointsAwarded };
}, { maxWait: 10000, timeout: 30000 });
```

#### 15. Halaman Profil Pelanggan

[Gambar 4.15 â€” Tangkapan layar Halaman Profil Pelanggan]

Halaman profil menampilkan data personal pelanggan (nama, email, telepon, tanggal lahir, jenis kelamin) beserta foto profil yang dapat diganti. Pada halaman ini juga terdapat kartu akses cepat menuju **Wishlist** dan **Poin**, manajemen alamat, serta bagian ubah kata sandi. Pelanggan dapat memperbarui data personal lalu menekan "Simpan Perubahan".

**Modul Program 15** *Source Code* Halaman Profil Pelanggan — `user/user.service.ts`

```typescript
// Mengambil data profil pelanggan yang sedang login
async getProfile(userId: string): Promise<UserDto> {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, role: true, phone: true,
      address: true, birthDate: true, gender: true,
      profileImageUrl: true, languagePreference: true,
    },
  });

  if (!user) {
    throw new HttpException(
      { status: STATUS_FAILURE, message: USER_MESSAGE.FAILURE.RETRIEVE },
      HttpStatus.NOT_FOUND,
    );
  }

  return new UserDto(user);
}
```
#### 16. Manajemen Alamat Pengiriman

[Gambar 4.16 â€” Tangkapan layar Manajemen Alamat]

Pada bagian manajemen alamat, pelanggan dapat menambah, mengubah, dan menghapus alamat pengiriman. Setiap alamat menyimpan nama penerima, nomor telepon, alamat lengkap, serta komponen wilayah (kabupaten/kota, kecamatan, kelurahan) dan koordinat untuk perhitungan jarak pengiriman.

**Modul Program 16** *Source Code* Tambah Alamat â€” `user/user-address.service.ts`

```typescript
return tx.userAddress.create({
  data: {
    userId,
    label: body.label,
    recipientName: body.recipientName,
    phone: body.phone,
    address: body.address,
    street: body.street ?? null,
    detail: body.detail ?? null,
    regencyId: body.regencyId ?? null,    regencyName: body.regencyName ?? null,
    districtId: body.districtId ?? null,  districtName: body.districtName ?? null,
    villageId: body.villageId ?? null,    villageName: body.villageName ?? null,
    postalCode: body.postalCode ?? null,
    latitude: body.latitude, longitude: body.longitude,
  },
});
```

#### 17. Ubah Kata Sandi

[Gambar 4.17 â€” Tangkapan layar Ubah Kata Sandi]

Pada bagian ubah kata sandi, pelanggan memasukkan kata sandi saat ini, kata sandi baru, dan konfirmasinya. Sistem membatasi penggantian kata sandi maksimal **3 kali seumur akun** (`passwordChangeCount`) — apabila batas ini telah tercapai, akun tidak dapat mengganti kata sandi lagi secara permanen (bukan sekadar penundaan sementara). Selain itu, terdapat **jeda 30 menit** antar penggantian yang masih tersisa. Sistem juga memvalidasi bahwa kata sandi baru tidak boleh sama dengan kata sandi lama, serta memverifikasi kecocokan kata sandi saat ini sebelum menyimpan kata sandi baru yang telah dienkripsi.

**Modul Program 17** *Source Code* Ubah Kata Sandi â€” `user/user.service.ts`

```typescript
async changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpException({ message: ERROR_CODE_DATA_NOT_FOUND }, HttpStatus.NOT_FOUND);

  // Batas seumur akun: maksimal 3 kali
  if (user.passwordChangeCount >= PASSWORD_CHANGE_MAX) {
    throw new HttpException({ message: 'You can only change your password 3 times per account.' }, HttpStatus.TOO_MANY_REQUESTS);
  }
  // Jeda 30 menit antar penggantian
  const waitSeconds = getPasswordChangeWaitSeconds(user.passwordChangeWindowStart, user.passwordChangeCount);
  if (waitSeconds > 0) throw new HttpException({ message: `You can change your password again in ...` }, HttpStatus.TOO_MANY_REQUESTS);

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) throw new HttpException({ message: 'Current password is incorrect' }, HttpStatus.BAD_REQUEST);

  const hashed = await bcrypt.hash(newPassword, 10);
  await this.prisma.user.update({
    where: { id: userId },
    data: { password: hashed, passwordChangeCount: { increment: 1 } },
  });
  return null;
}
```

#### 18. Halaman Wishlist

[Gambar 4.18 â€” Tangkapan layar Halaman Wishlist]

Halaman *wishlist* menampilkan daftar produk yang ditandai favorit oleh pelanggan, diurutkan dari yang paling baru ditambahkan. Penambahan ke *wishlist* bersifat *idempotent* (menambah produk yang sudah ada tidak menggandakan data). Pelanggan dapat menghapus produk dari *wishlist* langsung dari kartu produk.

**Modul Program 18** *Source Code* Wishlist â€” `wishlist/wishlist.service.ts`

```typescript
async addWishlist(userId: string, productId: string) {
  // Idempotent: menambah favorit yang sudah ada = no-op sukses
  const existing = await this.prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) return existing;
  return this.prisma.wishlist.create({ data: { userId, productId } });
}

async removeWishlist(userId: string, productId: string) {
  await this.prisma.wishlist.deleteMany({ where: { userId, productId } });
  return { message: 'Removed from wishlist', productId };
}
```

#### 19. Halaman Poin dan Riwayat Poin

[Gambar 4.19 â€” Tangkapan layar Halaman Poin & Riwayat Poin]

Halaman poin menampilkan saldo poin pelanggan beserta riwayat transaksi poin (perolehan dari ulasan dan penggunaan saat *checkout*) dengan paginasi. Poin diperoleh sebesar **1% dari nilai item** yang diulas (dengan komentar memenuhi panjang minimum), dan dapat ditukar saat *checkout* maksimal **50% dari total** pesanan. Modul Program berikut menampilkan pemberian poin dari ulasan.

**Modul Program 19** *Source Code* Pemberian Poin dari Ulasan â€” `point/point.service.ts`

```typescript
async awardReviewPoints(tx, args) {
  const rating = await tx.productRating.findUnique({ where: { id: args.productRatingId }, select: { pointsAwarded: true } });
  if (!rating || rating.pointsAwarded > 0) return 0;             // idempotent

  const commentLength = (args.comment ?? '').trim().length;
  if (commentLength < POINT_MIN_REVIEW_LENGTH) return 0;          // syarat panjang komentar

  const orderItem = await tx.orderItem.findUnique({ where: { id: args.orderItemId }, select: { priceAtOrder: true, quantity: true, orderId: true } });
  const itemTotal = Number(orderItem.priceAtOrder) * Number(orderItem.quantity);
  const pointsToAward = Math.floor(itemTotal * POINT_EARN_RATE);  // 1%
  if (pointsToAward <= 0) return 0;

  await tx.user.update({ where: { id: args.userId }, data: { points: { increment: pointsToAward } } });
  await tx.productRating.update({ where: { id: args.productRatingId }, data: { pointsAwarded: pointsToAward } });
  await tx.pointTransaction.create({ data: { userId: args.userId, orderId: args.orderId, amount: pointsToAward, type: PointTransactionType.EARN_REVIEW, description: 'Poin dari ulasan produk' } });
  return pointsToAward;
}
```

---

### 4.1.2 Sistem Admin (CMS)

#### 1. Halaman Login Admin

[Gambar 4.20 â€” Tangkapan layar Halaman Login Admin]

Halaman *login* admin berfungsi sebagai pintu masuk autentikasi bagi admin sebelum dapat mengakses CMS. Admin memasukkan email dan kata sandi, kemudian menekan "Masuk". Proses autentikasi menggunakan mekanisme yang sama dengan pelanggan, namun *token* yang diterbitkan memuat *role* `ADMIN`, dan setiap permintaan ke CMS divalidasi oleh `RolesGuard` untuk memastikan hanya admin yang dapat mengakses.

**Modul Program 20** *Source Code* Halaman Login Admin (Token & Peran Akses) — `auth/auth.service.ts`

```typescript
// Autentikasi admin memakai endpoint login yang sama dengan pelanggan
// (lihat Modul Program 1). Pembeda hak akses CMS terletak pada peran (role)
// yang disematkan ke dalam token JWT berikut, lalu diverifikasi oleh guard.
generateToken(user: User) {
  const payload = { sub: user.id, email: user.email, role: user.role };
  return {
    token: this.jwtService.sign(payload),
  };
}
```
#### 2. Halaman Dashboard

[Gambar 4.21 â€” Tangkapan layar Halaman Dashboard Admin]

Halaman *dashboard* merupakan tampilan utama yang pertama kali dilihat admin setelah masuk ke CMS. *Dashboard* memuat beberapa komponen utama: (1) **StatCards** — kartu ringkasan statistik toko berupa total produk, kategori, *brand*, pengguna, pesanan, dan total pendapatan; (2) **SalesChart** — grafik penjualan bulanan yang dapat difilter berdasarkan tahun; (3) **RecentOrders** — daftar pesanan terbaru; (4) **LowStockAlert** — peringatan otomatis untuk produk dengan stok di bawah ambang batas; (5) **ReviewReportAlert** — peringatan untuk ulasan yang telah dilaporkan oleh pelanggan dan belum dimoderasi; (6) **RevenueReport** — laporan pendapatan; (7) **ReturnLossReport** — laporan kerugian akibat retur; serta (8) **TopProductPairs** — rekomendasi produk yang sering dibeli bersamaan. Modul Program berikut menampilkan agregasi statistik *dashboard*.

**Modul Program 21** *Source Code* Statistik Dashboard â€” `statistics/statistics.service.ts`

```typescript
async getDashboardStatistics() {
  const totalProducts = await this.prisma.product.count();
  const totalCategories = await this.prisma.category.count();
  const totalBrands = await this.prisma.brand.count();
  const totalUsers = await this.prisma.user.count({ where: { role: { not: RoleUser.ADMIN } } });
  const totalOrders = await this.prisma.order.count();
  const totalRevenue = await this.prisma.order.aggregate({
    _sum: { totalPrice: true },
    where: { orderStatus: { in: this.REVENUE_STATUSES } },
  });

  return { statistics: { totalProducts, totalCategories, totalBrands, totalUsers, totalOrders, totalRevenue: totalRevenue._sum.totalPrice || 0 } };
}
```

#### 3. Manajemen Produk

[Gambar 4.22 â€” Tangkapan layar Halaman Manajemen Produk]
[Gambar 4.23 â€” Tangkapan layar Form Tambah/Edit Produk]

Halaman manajemen produk menampilkan daftar produk dengan fitur pencarian dan paginasi. Admin dapat menambah produk baru melalui formulir yang memuat field: kode produk, nama, deskripsi, harga jual, harga beli, stok, satuan (*unit*), berat, satuan berat, kategori, *brand*, gambar, serta atribut diskon persentase, kuantitas minimum grosir, dan harga grosir. Modul Program berikut menampilkan pembuatan produk baru.

**Modul Program 22** *Source Code* Tambah Produk â€” `product/product.service.ts`

```typescript
async createProduct(userId: string, data: {...}, file: Express.Multer.File) {
  createProductSchema.parse(data);

  let imageUrlUpload = DEFAULT_IMAGE_PRODUCT_PATH;
  if (file) imageUrlUpload = await this.cloudinaryService.uploadAndValidateImage(file);

  return this.prisma.product.create({
    data: {
      code: data.code, name: data.name, description: data.description,
      price: data.price, stock: data.stock, unit: data.unit,
      categoryId: data.categoryId, brandId: data.brandId,
      imageUrl: imageUrlUpload,
      discountPercentage: data.discountPercentage,
      minQuantityForDiscount: data.minQuantityForDiscount,
      bulkDiscountPrice: data.bulkDiscountPrice,
      weight: data.weight, weightUnit: data.weightUnit,
      purchasePrice: data.purchasePrice,
      createdBy: userId, updatedBy: userId,
    },
  });
}
```

#### 4. Manajemen Kategori

[Gambar 4.24 â€” Tangkapan layar Halaman Manajemen Kategori]

Halaman manajemen kategori memungkinkan admin menambah, mengubah, dan menghapus kategori produk. Setiap kategori menyimpan nama dan deskripsi, dan menjadi acuan pengelompokan produk pada filter di sisi pelanggan.

**Modul Program 23** *Source Code* Tambah Kategori â€” `category/category.service.ts`

```typescript
async createCategory(userId: string, data: { name: string; description?: string }) {
  createCategorySchema.parse(data);
  data.name = capitalizeWords(data.name);
  return this.prisma.category.create({ data: { ...data, createdBy: userId } });
}
```

#### 5. Manajemen Brand

[Gambar 4.25 â€” Tangkapan layar Halaman Manajemen Brand]

Halaman manajemen *brand* memungkinkan admin menambah, mengubah, dan menghapus *brand* produk beserta logonya. Data *brand* digunakan pada filter produk dan tampilan seksi *brand* di beranda.

**Modul Program 24** *Source Code* Tambah Brand â€” `brand/brand.service.ts`

```typescript
async createBrand(userId: string, data: { name: string; description?: string }, file?: Express.Multer.File) {
  let imageUrlUpload: string | undefined;
  if (file) imageUrlUpload = await this.cloudinaryService.uploadAndValidateImage(file);
  return this.prisma.brand.create({
    data: { name: data.name, description: data.description, logoUrl: imageUrlUpload, createdBy: userId },
  });
}
```

#### 6. Manajemen Pesanan

[Gambar 4.26 â€” Tangkapan layar Halaman Manajemen Pesanan]
[Gambar 4.27 â€” Tangkapan layar Modal Detail Pesanan (CMS)]

Halaman manajemen pesanan menampilkan seluruh pesanan dengan filter status dan pencarian. Admin dapat membuka detail pesanan dan memprosesnya melalui *wizard* status yang mengikuti dua jalur berbeda sesuai tipe pesanan. Untuk pesanan dengan tipe *pickup*, alur statusnya adalah: PAID â†’ PROCESSING â†’ READY_FOR_PICKUP â†’ COMPLETED. Untuk pesanan dengan tipe *delivery*, alur statusnya adalah: PAID â†’ PROCESSING â†’ ON_DELIVERY â†’ DELIVERED â†’ COMPLETED; status DELIVERED khusus berlaku untuk pesanan *delivery* setelah admin mengunggah foto bukti pengiriman sebagai konfirmasi bahwa paket telah sampai ke tangan pelanggan. Setiap perubahan status dicatat ke tabel riwayat (`trx_order_histories`). Modul Program di Halaman Verifikasi Pembayaran (Modul Program 21) menampilkan salah satu transisi status terpenting.

**Modul Program 25** *Source Code* Halaman Manajemen Pesanan (Admin) — `order/order.service.ts`

```typescript
// Mengambil daftar pesanan untuk CMS dengan pencarian, filter status, & paginasi
async getAllOrders(query: {
  page?: number; limit?: number; search?: string;
  filterOrderStatus?: OrderStatus; filterPaymentStatus?: PaymentStatus;
}) {
  const { page = 1, limit = 10, search, filterOrderStatus, filterPaymentStatus } = query;
  const whereCondition: any = {};

  if (search) {
    whereCondition.OR = [
      { user: { name: { contains: search, mode: 'insensitive' } } },
      { orderId: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (filterOrderStatus) whereCondition.orderStatus = filterOrderStatus;
  if (filterPaymentStatus) whereCondition.paymentStatus = filterPaymentStatus;

  const totalItems = await this.prisma.order.count({ where: whereCondition });
  const orders = await this.prisma.order.findMany({
    take: limit,
    skip: (page - 1) * limit,
    orderBy: { updatedAt: 'desc' },
    where: whereCondition,
    include: { user: true, items: true },
  });

  return { orders, totalItems };
}
```
#### 7. Verifikasi dan Penolakan Pembayaran

[Gambar 4.28 â€” Tangkapan layar Wizard Verifikasi Bukti Pembayaran]

Admin memeriksa bukti pembayaran yang diunggah pelanggan. Apabila valid, admin menekan "Verifikasi Pembayaran" sehingga status pembayaran menjadi terkonfirmasi dan status pesanan menjadi "Dibayar" (`PAID`). Apabila tidak valid, admin menekan "Tolak Pembayaran"; sistem mengembalikan stok produk yang sempat dipotong dan membatalkan pesanan. Kedua operasi berjalan dalam transaksi agar konsisten.

**Modul Program 26** *Source Code* Verifikasi & Tolak Pembayaran â€” `payment/payment.service.ts`

```typescript
// Verifikasi: pembayaran CONFIRMED, pesanan PAID, catat histori & waktu bayar
async verifyPayment(userId: string, id: string) {
  return this.prisma.$transaction(async (prisma) => {
    const paymentUpdate = await prisma.payment.update({ where: { id }, data: { paymentStatus: PaymentStatus.CONFIRMED } });
    await prisma.order.update({
      where: { id: paymentUpdate.orderId },
      data: {
        paymentStatus: PaymentStatus.CONFIRMED,
        orderStatus: OrderStatus.PAID,
        histories: { create: { status: OrderStatus.PAID, createdBy: userId } },
        payment: { update: { where: { id }, data: { paidAt: new Date() } } },
      },
    });
    return paymentUpdate;
  });
}

// Tolak: kembalikan stok tiap item, pembayaran REJECTED, pesanan CANCELLED
async rejectPayment(userId: string, id: string) {
  return this.prisma.$transaction(async (prisma) => {
    const paymentUpdate = await prisma.payment.update({
      where: { id }, data: { paymentStatus: PaymentStatus.REJECTED },
      include: { order: { include: { items: true } } },
    });
    for (const item of paymentUpdate.order.items) {
      await prisma.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
    await prisma.order.update({
      where: { id: paymentUpdate.orderId },
      data: { paymentStatus: PaymentStatus.REJECTED, orderStatus: OrderStatus.CANCELLED, histories: { create: { status: OrderStatus.CANCELLED, createdBy: userId } } },
    });
    return paymentUpdate;
  });
}
```

#### 8. Buat Pesanan Manual (POS)

[Gambar 4.29 â€” Tangkapan layar Halaman Buat Pesanan Admin]

Halaman buat pesanan memungkinkan admin membuat pesanan secara manual atas nama pelanggan (transaksi di toko). Admin memilih pelanggan, menambahkan produk dan kuantitas, kemudian mengonfirmasi. Pesanan yang dibuat melalui halaman ini secara otomatis menggunakan metode pembayaran **POS** (kasir) tanpa memerlukan pemilihan metode pembayaran oleh admin. Status pesanan langsung ditetapkan sebagai **COMPLETED** dan status pembayaran langsung **CONFIRMED** tanpa melalui proses pengunggahan bukti bayar maupun verifikasi. Sistem membuat pesanan dengan alur pemotongan stok yang sama seperti *checkout* pelanggan.

**Modul Program 27** *Source Code* Halaman Buat Pesanan Manual / POS (Admin) — `order/order.service.ts`

```typescript
// Membuat pesanan manual (POS) oleh admin atas nama pelanggan
async createOrderByAdmin(
  userId: string,
  body: { items: { productId: string; quantity: number }[]; amountPaid: number },
) {
  const data = { ...body, userId };
  createOrderSchema.parse(data);

  const productIds = data.items.map((item) => item.productId);
  const products = await this.prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  if (products.length !== data.items.length) {
    throw new Error('Some products not found');
  }

  const itemInputs = data.items.map((item) => ({
    quantity: item.quantity,
    product: products.find((p) => p.id === item.productId)!,
  }));

  this.validateStockAvailability(itemInputs);
  const totalPrice = calculateTotalPrice(itemInputs);

  const orderItems = itemInputs.map((input) => ({
    product: { connect: { id: input.product.id } },
    quantity: input.quantity,
    productName: input.product.name,
    priceAtOrder: input.product.price,
    subtotal: input.product.price * input.quantity,
  }));

  const stockDeductions = itemInputs.map((input) => ({
    productId: input.product.id,
    quantity: input.quantity,
  }));

  return this.createOrderByAdminRecord(data, orderItems, totalPrice, stockDeductions);
}
```
#### 9. Manajemen Metode Pembayaran

[Gambar 4.30 â€” Tangkapan layar Halaman Manajemen Metode Pembayaran]

Halaman ini memungkinkan admin mengelola rekening bank dan QRIS yang menjadi opsi pembayaran bagi pelanggan. Admin dapat menambah, mengubah, dan menghapus data rekening/QRIS.

**Modul Program 28** *Source Code* Tambah Rekening/QRIS â€” `bank-account/bank-account.service.ts`

```typescript
async create(userId: string, data: {...}, file?: Express.Multer.File) {
  // Untuk QRIS, gambar diunggah sebagai media terlebih dahulu â†’ qrisMediaId
  let qrisMediaId;
  if (file) { /* upload media QRIS â†’ qrisMediaId */ }

  return this.prisma.bankAccount.create({
    data: {
      bankName: data.bankName,
      bankAccountNumber: data.bankAccountNumber,
      accountHolder: data.accountHolderName,
      qrisMediaId,
      isActive: false,
      createdBy: userId,
    },
    include: { qrisMedia: true },
  });
}
```

#### 10. Manajemen Banner

[Gambar 4.31 â€” Tangkapan layar Halaman Manajemen Banner]

Halaman manajemen *banner* memungkinkan admin menambah, mengubah, dan menghapus *banner* promosi yang ditampilkan pada *slider* beranda pelanggan. Setiap *banner* memuat judul, deskripsi, jenis tautan, dan gambar.

**Modul Program 29** *Source Code* Tambah Banner â€” `media/media.service.ts`

```typescript
async createMedia(userId: string, data: {...}, file: Express.Multer.File) {
  const { name, description, sequence, mediaType, linkType, linkValue } = data;
  let imageUrlUpload = '';
  if (file) imageUrlUpload = await this.cloudinaryService.uploadAndValidateImage(file);

  return this.prisma.media.create({
    data: {
      name, description,
      sequence: parseInt(sequence),
      mediaType,                 // mis. 'BANNER'
      url: imageUrlUpload,
      linkType, linkValue,
      createdBy: userId,
    },
  });
}
```

#### 11. Manajemen Pengumuman

[Gambar 4.32 â€” Tangkapan layar Halaman Manajemen Pengumuman]

Halaman manajemen pengumuman memungkinkan admin membuat pengumuman yang ditampilkan pada *announcement bar* pelanggan. Pengumuman memuat judul, isi, tanggal mulai, dan tanggal berakhir sehingga tampil hanya pada rentang waktu yang ditentukan.

**Modul Program 30** *Source Code* Tambah Pengumuman â€” `announcement/announcement.service.ts`

```typescript
async create(userId: string, data: {...}) {
  createAnnouncementSchema.parse(data);
  return this.prisma.announcement.create({
    data: {
      title: data.title, content: data.content,
      isActive: data.isActive ?? true,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      createdBy: userId,
    },
  });
}
```

#### 12. Manajemen Pengguna

[Gambar 4.33 â€” Tangkapan layar Halaman Manajemen Pengguna]
[Gambar 4.34 â€” Tangkapan layar Detail/Edit Pengguna]

Halaman manajemen pengguna menampilkan daftar pengguna terdaftar dengan fitur pencarian. Admin dapat melihat detail pengguna serta memperbarui data seperti status aktif (`isActive`) dan *role*. Modul Program berikut menampilkan pengambilan daftar pengguna dengan pencarian dan paginasi.

**Modul Program 31** *Source Code* Daftar Pengguna â€” `user/user.service.ts`

```typescript
let whereCondition: any = {};

if (search) {
  whereCondition = {
    name: {
      contains: search,
      mode: 'insensitive',
    },
  };
}

if (filterUserRole) {
  whereCondition.role = filterUserRole;
}

const totalItems = await this.prisma.user.count({
  where: whereCondition,
});

const users = await this.prisma.user.findMany({
  take: limit,
  skip: (page - 1) * limit,
  orderBy: { [sortField]: sortOrder },
  where: whereCondition,
  select: {
    id: true, name: true, email: true, role: true,
    phone: true, createdAt: true, updatedAt: true,
    profileImageUrl: true, isActive: true, isVerified: true,
  },
});
```

#### 13. Pengaturan Toko

[Gambar 4.35 â€” Tangkapan layar Halaman Pengaturan Toko]

Halaman pengaturan toko memungkinkan admin mengonfigurasi nama toko, alamat, koordinat lokasi, radius pengiriman, minimum pembelian untuk pengiriman, serta pengaturan diskon pembelian pertama. Data ini menjadi acuan perhitungan kelayakan pengiriman dan diskon pada sisi pelanggan.

**Modul Program 32** *Source Code* Perbarui Pengaturan Toko â€” `store-settings/store-settings.service.ts`

```typescript
async updateStoreSettings(data: {...}) {
  let settings = await this.prisma.storeSettings.findFirst();

  // Jika belum ada, buat baris pengaturan default (singleton)
  if (!settings) {
    return this.prisma.storeSettings.create({
      data: {
        storeName: data.storeName || 'Toko Langgananku',
        storeAddress: data.storeAddress,
        storeLatitude: data.storeLatitude ?? 0, storeLongitude: data.storeLongitude ?? 0,
        maxDeliveryRadius: data.maxDeliveryRadius ?? 5,
        minPurchaseDelivery: data.minPurchaseDelivery ?? 500000,
        firstPurchaseDiscountEnabled: data.firstPurchaseDiscountEnabled ?? true,
        firstPurchaseDiscountPercent: data.firstPurchaseDiscountPercent ?? 5,
      },
    });
  }

  return this.prisma.storeSettings.update({
    where: { id: settings.id },
    data: {
      ...(data.storeName !== undefined && { storeName: data.storeName }),
      ...(data.maxDeliveryRadius !== undefined && { maxDeliveryRadius: data.maxDeliveryRadius }),
      ...(data.minPurchaseDelivery !== undefined && { minPurchaseDelivery: data.minPurchaseDelivery }),
      ...(data.firstPurchaseDiscountPercent !== undefined && { firstPurchaseDiscountPercent: data.firstPurchaseDiscountPercent }),
      // ... field lain mengikuti pola spread bersyarat
    },
  });
}
```

#### 14. Manajemen Pengeluaran (Biaya Lain-Lain)

[Gambar 4.36 â€” Tangkapan layar Halaman Manajemen Pengeluaran]

Halaman manajemen pengeluaran mencatat biaya operasional toko di luar pembelian stok. Data ini digunakan pada laporan keuangan untuk menghitung laba bersih.

**Modul Program 33** *Source Code* Tambah Pengeluaran â€” `expense/expense.service.ts`

```typescript
async create(userId: string, data: {...}) {
  createExpenseSchema.parse(data);
  data.name = capitalizeWords(data.name);
  const totalPrice = data.quantity * data.unitPrice;

  return this.prisma.expense.create({
    data: {
      name: data.name,
      quantity: data.quantity, unitPrice: data.unitPrice, totalPrice,
      transactionDate: new Date(data.transactionDate),
      note: data.note, createdBy: userId,
    },
  });
}
```

#### 15. Manajemen Distributor

[Gambar 4.37 â€” Tangkapan layar Halaman Manajemen Distributor]

Halaman manajemen distributor mencatat data pemasok/distributor beserta transaksi pembelian stok. Data ini menjadi dasar laporan pembelian dan rekomendasi restok.

**Modul Program 34** *Source Code* Tambah Distributor â€” `distributor/distributor.service.ts`

```typescript
async create(userId: string, data: {...}) {
  createDistributorSchema.parse(data);
  data.name = capitalizeWords(data.name);
  return this.prisma.distributor.create({
    data: {
      name: data.name,
      transactionDate: new Date(data.transactionDate),
      amount: data.amount, note: data.note, createdBy: userId,
    },
  });
}
```

#### 16. Manajemen Retur

[Gambar 4.38 â€” Tangkapan layar Halaman Manajemen Retur]

Halaman manajemen retur menangani pengajuan retur produk dari pesanan yang telah terkirim/selesai. Sistem memvalidasi kelayakan pesanan, memastikan kuantitas retur tidak melebihi sisa kuantitas item yang belum diretur, menyimpan foto bukti, dan menghitung nilai pengembalian (*refund*). Admin kemudian dapat memproses penyelesaian retur (penggantian/`REPLACEMENT` atau pengembalian dana/`REFUND`).

**Modul Program 35** *Source Code* Membuat Retur â€” `return/return.service.ts`

```typescript
async createReturn(userId, body, file) {
  const data = createReturnSchema.parse(body);
  if (!file) throw new Error(RETURN_MESSAGE.VALIDATION.PHOTO_REQUIRED);

  const orderItem = await this.prisma.orderItem.findUnique({
    where: { id: data.orderItemId },
    include: { order: { select: { orderStatus: true } }, returns: { select: { quantity: true } } },
  });

  // Hanya pesanan terkirim/selesai yang boleh diretur
  if (orderItem.order.orderStatus !== OrderStatus.COMPLETED && orderItem.order.orderStatus !== OrderStatus.DELIVERED)
    throw new Error(RETURN_MESSAGE.VALIDATION.ORDER_NOT_ELIGIBLE);

  // Kuantitas retur tidak boleh melebihi sisa yang belum diretur
  const alreadyReturned = orderItem.returns.reduce((s, r) => s + r.quantity, 0);
  if (data.quantity > orderItem.quantity - alreadyReturned)
    throw new Error(RETURN_MESSAGE.VALIDATION.EXCEEDS_AVAILABLE_QUANTITY /* ... */);

  const photoUrl = (await this.cloudinaryService.uploadImage(file)).secure_url;
  const refundAmount = Number(orderItem.priceAtOrder ?? 0) * data.quantity;

  return this.prisma.return.create({
    data: { orderItemId: data.orderItemId, quantity: data.quantity, reason: data.reason, resolution: data.resolution, photoUrl, refundAmount, createdBy: userId },
  });
}
```

#### 17. Moderasi Ulasan Dilaporkan

[Gambar 4.39 â€” Tangkapan layar Halaman Moderasi Ulasan]

Halaman moderasi ulasan menampilkan ulasan-ulasan yang dilaporkan pelanggan beserta alasannya. Admin dapat menyembunyikan ulasan yang melanggar (`isHidden = true`); saat ulasan disembunyikan, sistem menghitung ulang rata-rata *rating* produk dengan mengecualikan ulasan tersembunyi. Pelanggan tidak dapat melaporkan ulasannya sendiri, dan laporan ganda dari pelanggan yang sama di-*upsert* (tidak menggandakan).

**Modul Program 36** *Source Code* Sembunyikan Ulasan + Hitung Ulang Rating â€” `review-report/review-report.service.ts`

```typescript
async setReviewVisibility(adminId, reviewId, isHidden) {
  const review = await this.prisma.productRating.findUnique({ where: { id: reviewId }, select: { id: true, productId: true } });
  if (!review) throw new NotFoundException('Ulasan tidak ditemukan');

  return this.prisma.$transaction(async (tx) => {
    await tx.productRating.update({
      where: { id: reviewId },
      data: { isHidden, hiddenAt: isHidden ? new Date() : null, hiddenBy: isHidden ? adminId : null },
    });
    // Rata-rata hanya dari ulasan yang tidak disembunyikan
    const aggregate = await tx.productRating.aggregate({ where: { productId: review.productId, isHidden: false }, _avg: { rating: true }, _count: { rating: true } });
    await tx.product.update({ where: { id: review.productId }, data: { averageRating: aggregate._avg.rating ?? 0, ratingCount: aggregate._count.rating } });
    return { reviewId, isHidden };
  });
}
```

#### 18. Rekomendasi Restok

[Gambar 4.40 â€” Tangkapan layar Halaman Rekomendasi Restok]

Halaman rekomendasi restok membantu admin menentukan produk yang perlu dibeli ulang. Sistem menghitung rata-rata penjualan harian tiap produk dalam rentang waktu tertentu, menghitung *reorder point* berdasarkan *lead time* dan *safety stock*, lalu menyarankan kuantitas pembelian beserta estimasi biayanya. Modul Program berikut menampilkan inti perhitungan rekomendasi restok.

**Modul Program 37** *Source Code* Rekomendasi Restok â€” `product/product.service.ts`

```typescript
// 1. Total terjual per produk dalam rentang waktu (hanya order yang benar-benar dibeli)
const grouped = await this.prisma.orderItem.groupBy({
  by: ['productId'],
  where: { order: { createdAt: { gte: windowStart }, orderStatus: { in: this.PURCHASED_ORDER_STATUSES } } },
  _sum: { quantity: true },
});

// 2. Hitung reorder point & saran qty per produk
const items = products.map((p) => {
  const totalSold = soldMap.get(p.id) ?? 0;
  const avgDailySales = totalSold / windowDays;
  const reorderPoint = Math.ceil(avgDailySales * (leadTimeDays + safetyDays));
  const recommendedQty = Math.max(0, reorderPoint - p.stock);
  const estimatedCost = recommendedQty * Number(p.purchasePrice ?? 0);
  return { ...p, totalSold, avgDailySales, reorderPoint, recommendedQty, estimatedCost };
}).filter((r) => r.recommendedQty > 0);
```

---

## 4.2 Hasil Pengujian

Pengujian sistem dilakukan untuk memastikan bahwa sistem *e-commerce* berbasis web berjalan sesuai dengan kebutuhan fungsional serta mudah digunakan oleh pengguna. Dalam penelitian ini, pengujian dilakukan melalui dua metode, yaitu *Black Box Testing* dan *Usability Testing*.

### 4.2.1 Black Box Testing

*Black Box Testing* merupakan metode pengujian perangkat lunak yang berfokus pada masukan (*input*) dan keluaran (*output*) untuk memastikan sistem berjalan sesuai dengan spesifikasi yang telah ditetapkan. Pengujian ini sangat bermanfaat dalam menjamin bahwa perangkat lunak berfungsi sebagaimana mestinya, sesuai dengan kebutuhan pengguna akhir, serta mampu menangani baik masukan yang valid maupun tidak valid (Nidhra, 2012). Dalam penelitian ini, skenario *black box testing* dibagi menjadi dua kategori, yaitu skenario untuk pelanggan dan skenario untuk admin (skenario lengkap terdapat pada BAB III sub-bab Pengujian). Pengujian dilakukan secara berulang pada setiap iterasi pengembangan guna memastikan bahwa setiap fungsionalitas sistem dapat berjalan dengan benar dan konsisten sebelum diterapkan secara penuh. *Black box testing* dilakukan oleh **2 penguji** yang merupakan ahli di bidang rancang bangun perangkat lunak. Berikut merupakan profil penguji sistem. Dokumentasi *Black Box Testing* terlampir pada Lampiran.

**Tabel 4.1** Profil Tester *Black Box Testing*

| No | Nama | Pekerjaan | Instansi / Perusahaan |
|----|------|-----------|------------------------|
| 1 | [ISI NAMA TESTER 1] | [ISI â€” mis. Fullstack Engineer] | [ISI INSTANSI] |
| 2 | [ISI NAMA TESTER 2] | [ISI â€” mis. Quality Control] | [ISI INSTANSI] |

Skor pengujian dihitung menggunakan metrik *feature completeness* dengan rumus berikut:

$$x = \frac{i}{p}$$

Keterangan:
- **x** = skor *feature completeness*
- **i** = jumlah fitur yang sesuai (berfungsi sesuai "Hasil yang Diharapkan")
- **p** = jumlah fitur yang dirancang

Skor rata-rata diperoleh dari rata-rata skor seluruh penguji. Nilai 1 (atau mendekati 1) menandakan sistem telah memenuhi standar *functional suitability*.

> **Catatan jumlah fitur:** Berdasarkan skenario BAB III, sistem ini memiliki **[ISI JUMLAH] skenario fitur** (gabungan pelanggan + admin). Sesuaikan nilai `p` dengan jumlah skenario final Anda.

#### 1. Pengujian Pertama

Pengujian pertama merupakan tahap awal pengujian yang dilakukan setelah sistem selesai dikembangkan. Pada tahap ini, setiap skenario yang menghasilkan keluaran sesuai dengan "Hasil yang Diharapkan" namun dinilai masih memerlukan perbaikan oleh penguji, tetap dikategorikan sebagai hasil yang belum sesuai.

**Tabel 4.2** Hasil *Black Box Testing* Iterasi 1

| Penguji | Jumlah fitur yang dirancang | Jumlah fitur yang sesuai | Deskripsi fitur yang tidak sesuai | Skor *feature completeness* |
|---------|:---:|:---:|---|:---:|
| Penguji 1 | [p] | [i] | [ISI temuan: fitur X belum sesuai, dst.] | x1 = i/p = [ ] |
| Penguji 2 | [p] | [i] | [ISI temuan] | x2 = i/p = [ ] |
| **Rata-rata** | | | | **(x1 + x2) / 2 = [ ]** |

Hasil *black box testing* pada iterasi pertama mendapatkan skor *functional suitability* sebesar **[ISI]**. Dengan demikian, disimpulkan bahwa masih diperlukan perbaikan sistem agar skor mendekati 1.

#### 2. Pengujian Kedua

Pengujian kedua dilakukan setelah perbaikan sistem berdasarkan hasil pengujian pertama. Aturan penilaian sama seperti iterasi pertama.

**Tabel 4.3** Hasil *Black Box Testing* Iterasi 2

| Penguji | Jumlah fitur yang dirancang | Jumlah fitur yang sesuai | Deskripsi fitur yang tidak sesuai | Skor *feature completeness* |
|---------|:---:|:---:|---|:---:|
| Penguji 1 | [p] | [i] | [ISI temuan] | x1 = [ ] |
| Penguji 2 | [p] | [i] | [ISI temuan] | x2 = [ ] |
| **Rata-rata** | | | | **[ ]** |

Hasil *black box testing* iterasi kedua mendapatkan skor sebesar **[ISI]**, sehingga [masih diperlukan perbaikan / mendekati 1].

#### 3. Pengujian Ketiga

Pengujian ketiga dilakukan setelah perbaikan berdasarkan hasil iterasi kedua.

**Tabel 4.4** Hasil *Black Box Testing* Iterasi 3

| Penguji | Jumlah fitur yang dirancang | Jumlah fitur yang sesuai | Deskripsi fitur yang tidak sesuai | Skor *feature completeness* |
|---------|:---:|:---:|---|:---:|
| Penguji 1 | [p] | [p] | - | x1 = 1 |
| Penguji 2 | [p] | [p] | - | x2 = 1 |
| **Rata-rata** | | | | **1** |

Hasil *black box testing* pada iterasi ketiga mendapatkan skor *functional suitability* sebesar **1**. Dengan demikian, disimpulkan bahwa sistem yang dikembangkan dapat beroperasi secara optimal dan dapat diterima sesuai standar yang berlaku.

### 4.2.2 Usability Testing

Pada penelitian ini, *usability testing* dilakukan untuk menilai sejauh mana sistem *e-commerce* yang dikembangkan dapat mendukung pengguna dalam menyelesaikan tugas tertentu secara efektif dan efisien. Dokumentasi *usability testing* terdapat pada Lampiran.

#### 1. Usability Testing Sistem Admin

Tahapan *usability testing* bagian admin dilakukan kepada **[ISI JUMLAH, acuan: 3]** partisipan. Berdasarkan skenario tugas pada BAB III (T1â€“T[n]), berikut merupakan data waktu penyelesaian tugas untuk satu sesi pengujian.

##### a. Hasil Pengujian

**1) Hasil Waktu Tugas**

**Tabel 4.5** Waktu Penyelesaian *Task Usability Testing* Admin

| Partisipan Uji | T1 | T2 | T3 | ... | Tn |
|----------------|----|----|----|-----|----|
| P1 | [ ](S) | [ ](S) | [ ](PS) | | [ ](S) |
| P2 | [ ](S) | [ ](S) | [ ](S) | | [ ](S) |
| P3 | [ ](S) | [ ](S) | [ ](S) | | [ ](S) |
| **Total** | | | | | |
| **Rata-rata** | | | | | |

> Keterangan kategori: **S** (*Success*) = berhasil sesuai alur; **PS** (*Partial Success*) = berhasil dengan penyimpangan alur; **F** (*Fail*) = gagal. Bobot waktu: S Ã— 1; PS Ã— 0,5; F Ã— 0.

**2) Kendala Partisipan Saat Pengujian**

**Tabel 4.6** Kendala Partisipan Saat *Usability Testing* Admin

| Partisipan Uji | Keterangan Kendala Partisipan |
|----------------|--------------------------------|
| P1 | [ISI kendala / "Tidak ada"] |
| P2 | [ISI kendala] |
| P3 | [ISI kendala] |

##### b. Analisis Hasil

**1) Aspek *Learnability* (Success Rate)**

$$Success\ Rate = \frac{(S + (PS \times 0,5))}{Total\ Task \times Total\ Partisipan} \times 100\%$$

**Tabel 4.7** Analisis *Learnability* Sistem Admin

| Partisipan Uji | S | PS | F | Perhitungan | Success Rate (%) |
|----------------|---|----|---|-------------|:----------------:|
| P1 | [ ] | [ ] | [ ] | (S + PSÃ—0,5) / (nÃ—1) Ã—100% | [ ] |
| P2 | [ ] | [ ] | [ ] | | [ ] |
| P3 | [ ] | [ ] | [ ] | | [ ] |
| **Total** | | | | | **[ ]** |

> Interpretasi: â‰¥ 90% = sangat efektif.

**2) Aspek *Efficiency* (Time Based Efficiency)**

$$Time\ Based\ Efficiency = \frac{n_{ij}}{t_{ij}} \qquad ; \qquad Rata{-}Rata\ TBE = \frac{1}{N}\sum_{i=1}^{n}\frac{n_{ij}}{t_{ij}}$$

**Tabel 4.8** Analisis *Time Based Efficiency* Sistem Admin

| Partisipan Uji | T1 | T2 | ... | Tn |
|----------------|----|----|-----|----|
| P1 | [ ](S) | [ ](S) | | [ ](S) |
| P2 | [ ](S) | [ ](S) | | [ ](S) |
| P3 | [ ](S) | [ ](S) | | [ ](S) |
| **TBE (goals/sec)** | [ ] | [ ] | | [ ] |
| **Rata-rata TBE** | | **[ ]** | | |

> Interpretasi (Tabel Indikator *Time Behaviour*): < 25 detik = Sangat Cepat; 25â€“35 detik = Cepat; > 35 detik = Lambat.

**3) Aspek *Errors* (Error Rate)**

$$Error\ Rate = \frac{Total\ Defect}{Opportunities \times Total\ Participants}$$

**Tabel 4.9** Analisis *Error Rate* Sistem Admin

| Partisipan Uji | T1 | T2 | ... | Tn |
|----------------|----|----|-----|----|
| P1 | [ ] | [ ] | | [ ] |
| P2 | [ ] | [ ] | | [ ] |
| P3 | [ ] | [ ] | | [ ] |
| **Jumlah** | | | | |
| **Error Rate per Task** | | | | |

> Pembanding: rata-rata kesalahan pengguna menurut Sauro (2010) = 0,70. Nilai di bawahnya tergolong rendah.

**4) Aspek *Memorability***

$$\bar{x} = \frac{\sum x}{n}$$

**Tabel 4.10** Analisis Nilai *Memorability* Sistem Admin

| Partisipan Uji | Q1 | Q2 | Q3 | Q4 |
|----------------|----|----|----|----|
| P1 | [ ] | [ ] | [ ] | [ ] |
| P2 | [ ] | [ ] | [ ] | [ ] |
| P3 | [ ] | [ ] | [ ] | [ ] |
| **Rata-rata** | | | | |

> Kuesioner *memorability* menggunakan skala Likert 1â€“5; interpretasi mengikuti Tabel Interval Kriteria Penilaian pada BAB II.

**5) Aspek *Satisfaction* (SUS)**

**Tabel 4.11** Hasil Kuisioner SUS

| Partisipan Uji | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 |
|----------------|----|----|----|----|----|----|----|----|----|-----|
| P1 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| P2 | | | | | | | | | | |
| P3 | | | | | | | | | | |

**Tabel 4.12** Kalkulasi Nilai Kuisioner SUS

| Partisipan Uji | Jumlah (setelah konversi ganjil âˆ’1, genap 5âˆ’) | Skor (Jumlah Ã— 2,5) |
|----------------|:---:|:---:|
| P1 | [ ] | [ ] |
| P2 | [ ] | [ ] |
| P3 | [ ] | [ ] |
| **Total Skor SUS** | | [ ] |
| **Skor rata-rata SUS** | | **[ ]** |

> Aturan hitung SUS: pernyataan ganjil = (nilai âˆ’ 1); pernyataan genap = (5 âˆ’ nilai); jumlahkan lalu Ã— 2,5; rata-ratakan antar partisipan. Skor > 70 = *usability* baik.

**Tabel 4.13** Interpretasi Skor SUS

| Penilaian | Skor SUS | Acceptable Range | Adjective Rating | Grade Score |
|-----------|:---:|:---:|:---:|:---:|
| Interpretasi Skor SUS | [ ] | [Acceptable/...] | [Excellent/Good/...] | [A+/A/B/...] |

#### 2. Usability Testing Sistem Pelanggan

*Usability testing* pada bagian pelanggan difokuskan pada aspek **efisiensi (*efficiency*)**, karena dalam konteks pelanggan, kecepatan menyelesaikan tugas (mis. melakukan pemesanan) lebih diprioritaskan. Pengujian dilakukan pada sistem yang telah selesai dibangun (bukan *prototype*), setelah seluruh tahapan *black box testing* selesai. Berdasarkan skenario tugas pelanggan pada BAB III (T1â€“T[n]), berikut data waktu penyelesaiannya.

##### a. Hasil Waktu Pengujian

**Tabel 4.14** Waktu Penyelesaian *Task Usability Testing* Pelanggan

| Partisipan Uji | T1 | T2 | T3 | ... | Tn |
|----------------|----|----|----|-----|----|
| P1 | [ ](S) | [ ](S) | [ ](S) | | [ ](S) |
| P2 | [ ](S) | [ ](S) | [ ](S) | | [ ](S) |
| **Total** | | | | | |
| **Rata-rata** | | | | | |

##### b. Analisis Efisiensi

$$Time\ Based\ Efficiency = \frac{n_{ij}}{t_{ij}} \qquad ; \qquad Rata{-}Rata\ TBE = \frac{1}{N}\sum_{i=1}^{n}\frac{n_{ij}}{t_{ij}}$$

**Tabel 4.15** Analisis *Time Based Efficiency* Sistem Pelanggan

| Partisipan Uji | T1 | T2 | T3 | Tn |
|----------------|----|----|----|----|
| P1 | [ ](S) | [ ](S) | [ ](S) | [ ](S) |
| P2 | [ ](S) | [ ](S) | [ ](S) | [ ](S) |
| **TBE (goals/sec)** | [ ] | [ ] | [ ] | [ ] |
| **Rata-rata TBE** | | **[ ]** | | |

Berdasarkan Tabel 4.15, rata-rata *time based efficiency* pada sistem pelanggan sebesar **[ISI] goals/sec**. Artinya, dalam satu detik partisipan mampu menyelesaikan **[ISI]%** tugas, dengan rata-rata waktu **[ISI] detik** untuk menuntaskan satu tugas. Jika dilihat dari kategori *time behavior*, hasil ini termasuk dalam kualifikasi **[Sangat Cepat/Cepat/Lambat]**.

---

> **Lampiran BAB IV (sesuai acuan):** dokumentasi foto pelaksanaan *Black Box Testing* (per iterasi: tanggal, lokasi, foto) dan *Usability Testing* (per partisipan: tanggal, nama, jenis kelamin, lokasi, foto/tangkapan layar), serta lembar kuisioner yang telah diisi.
