# Deploy ke VPS — E-Commerce (Skripsi)

Arsip ini berisi 3 aplikasi. Setelah diekstrak, strukturnya:

```
website-edit/
├── nest-ecommerce-service-main/      # Backend (NestJS + Prisma)  -> port 3000
│   └── nest-ecommerce-service-main/  # (project sebenarnya ada di sub-folder ini)
├── next-ecommerce-app-main/          # Frontend toko (Next.js)    -> port 3000
│   └── next-ecommerce-app-main/
├── next-ecommerce-cms-main/          # CMS admin (Next.js)         -> port 3002
│   └── next-ecommerce-cms-main/
└── DEPLOY_README.md                  # file ini
```

> Catatan: tiap project ada di **sub-folder dengan nama sama** (mis. `nest-ecommerce-service-main/nest-ecommerce-service-main/`). Jalankan perintah dari dalam sub-folder itu.

Yang **TIDAK** ikut di arsip (sengaja, supaya kecil) dan harus dibuat ulang di VPS:
`node_modules/`, `.next/`, `dist/`, `.git/`. Semua dibuat ulang dengan `npm install` + `npm run build`.

File `.env` **ikut disertakan**, jadi koneksi database & konfigurasi langsung jalan.

---

## Database — PENTING

Database memakai **Supabase (PostgreSQL cloud)**, bukan database lokal. Jadi:

- Data (produk, order, user, dll) **sudah ada di cloud Supabase** dan bisa diakses dari VPS mana pun.
- VPS cukup memakai `DATABASE_URL` & `DIRECT_URL` yang ada di `.env` backend — **tidak perlu pindah/restore data**.
- Begitu backend jalan di VPS, semua data otomatis tersedia.

Struktur lengkap database juga dilampirkan di:
`nest-ecommerce-service-main/nest-ecommerce-service-main/prisma/full-schema.sql`
(plus riwayat lengkap di `prisma/migrations/`).

**Kalau mau pakai database baru/lokal** (bukan Supabase):
1. Buat database PostgreSQL kosong, set `DATABASE_URL` & `DIRECT_URL` di `.env` backend ke DB itu.
2. Bangun strukturnya: `npx prisma migrate deploy` (pakai folder `migrations/`)
   atau impor langsung: `psql "<DATABASE_URL>" -f prisma/full-schema.sql`.
3. Data tidak ikut (perlu di-export sendiri dari Supabase jika diinginkan).

---

## Prasyarat di VPS
- Node.js 18+ (disarankan 20 LTS) dan npm
- (Opsional) pm2 untuk menjalankan proses di background

---

## 1) Backend — NestJS (port 3000)
```bash
cd website-edit/nest-ecommerce-service-main/nest-ecommerce-service-main
npm install                 # otomatis menjalankan "prisma generate"
npm run build               # prisma generate && nest build
npm run start:prod          # node dist/main   (atau: pm2 start dist/main.js --name api)
```
- Pastikan `.env` terisi (DATABASE_URL, DIRECT_URL, dan variabel lain seperti API key, JWT, Cloudinary, email — lihat `.env.example`).
- Port bisa diubah lewat env `PORT`.

## 2) Frontend Toko — Next.js (port 3000)
```bash
cd website-edit/next-ecommerce-app-main/next-ecommerce-app-main
npm install
npm run build
npm run start               # default port 3000; ubah dengan: npm run start -- -p 3001
```
- Cek `.env`: pastikan URL API backend menunjuk ke alamat backend di VPS.

## 3) CMS Admin — Next.js (port 3002)
```bash
cd website-edit/next-ecommerce-cms-main/next-ecommerce-cms-main
npm install
npm run build
npm run start -- -p 3002    # (script dev sudah memakai -p 3002)
```
- Cek `.env`: pastikan URL API backend menunjuk ke backend di VPS.

---

## Catatan port & reverse proxy
Default: backend `3000`, toko `3000`, CMS `3002` — backend dan toko sama-sama 3000, jadi
**ubah salah satu** saat dijalankan bersamaan (mis. backend 3000, toko 3001, CMS 3002).
Disarankan pakai reverse proxy (Nginx) + domain/subdomain untuk tiap aplikasi.

## Cek cepat
- Backend hidup: buka `http://<ip>:3000/` (atau endpoint health/swagger bila ada).
- Setelah ketiganya jalan, coba login CMS dan buka halaman Produk untuk memastikan koneksi DB OK.
