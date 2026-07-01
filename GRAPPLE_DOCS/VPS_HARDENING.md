# Panduan Hardening VPS — Anti Cryptominer

Dokumen ini menjelaskan langkah wajib supaya VPS tidak gampang dibobol dan ditanami cryptominer (gejala: CPU 100% mendadak, port aneh terbuka).

## Ringkasan Penyebab Sebelumnya

| Penyebab | Status |
|---|---|
| SSH password root → di-brute force | ❗ HARUS DIPERBAIKI |
| Kredensial `.env` bocor (folder OneDrive + pernah ke chat AI) | ❗ ROTATE SEMUA |
| Port aplikasi exposed langsung tanpa Nginx | ❗ PASANG REVERSE PROXY |
| Tidak ada rate limit, helmet, swagger production | ✅ Sudah dipatch di kode |

---

## STEP 0 — Bersihkan VPS yang sudah keinfeksi (kalau masih ada)

Jangan langsung deploy ulang ke VPS yang sama tanpa bersih dulu. Cryptominer biasanya pasang persistence (cron, systemd unit, ssh key tambahan).

```bash
# Login ke VPS
ssh root@IP_VPS

# 1. Cek proses yang makan CPU
top -c -o %CPU
# Cari nama mencurigakan: xmrig, kinsing, kdevtmpfsi, kthreaddi, masscan, .X11, etc.

# 2. Cek cron jobs yang ditanam attacker
crontab -l
cat /etc/crontab
ls -la /etc/cron.*/ /var/spool/cron/

# 3. Cek systemd service mencurigakan
systemctl list-units --type=service --state=running

# 4. Cek SSH keys tambahan yang ditanam attacker
cat ~/.ssh/authorized_keys
cat /root/.ssh/authorized_keys

# 5. Cek file di /tmp /var/tmp /dev/shm (lokasi favorit malware)
ls -la /tmp /var/tmp /dev/shm

# 6. Cek listener port aneh
ss -tulpn
```

**Kalau ada infeksi serius, paling aman: BUAT VPS BARU dari scratch, jangan reuse VPS lama.** Bayar Rp50rb buat reset image lebih murah daripada main kucing-kucingan sama malware.

---

## STEP 1 — Rotate SEMUA kredensial yang bocor

Sebelum apapun. Wajib.

- [ ] Reset password database Supabase
- [ ] Generate `JWT_SECRET_KEY` baru (min 64 char random)
- [ ] Regenerate Cloudinary API secret
- [ ] Revoke + buat ulang Resend API key
- [ ] Ganti `API_KEY` internal (UUID baru)
- [ ] Update `.env` di VPS dengan kredensial baru

Generate random secret cepat di PowerShell:
```powershell
[guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
```

---

## STEP 2 — Pindahkan project keluar dari OneDrive

Folder `C:\Users\User\OneDrive\...` itu **disinkronisasi ke cloud Microsoft**. Semua `.env` ikut ke cloud. Pindahkan ke folder lokal:

```powershell
# Pindah ke folder non-OneDrive
Move-Item "C:\Users\User\OneDrive\Documents\KULIAH\SKRIPSI ASIK\WEBSITE EDIT" "C:\dev\skripsi-website"
```

Atau minimal exclude folder ini dari OneDrive sync (klik kanan folder → "Free up space" / "Stop syncing").

---

## STEP 3 — SSH Hardening (paling penting)

### 3a. Buat user non-root + sudo

Di VPS (login sebagai root sekali ini terakhir):
```bash
# Buat user baru
adduser deploy
usermod -aG sudo deploy

# Test login dari laptop di terminal LAIN (jangan tutup yang root!)
# ssh deploy@IP_VPS  → harus berhasil + bisa `sudo -i`
```

### 3b. Setup SSH key (no more password)

Di laptop (PowerShell):
```powershell
# Generate key kalau belum punya
ssh-keygen -t ed25519 -C "tiohida23@gmail.com"

# Copy public key ke VPS
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh deploy@IP_VPS "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

### 3c. Disable password login + root login

Di VPS:
```bash
sudo nano /etc/ssh/sshd_config
```

Pastikan ada baris ini (uncomment / ubah):
```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
ChallengeResponseAuthentication no
UsePAM no
```

Restart SSH (jangan tutup terminal lama sampai login baru terverifikasi):
```bash
sudo systemctl restart sshd

# Di terminal LAIN test:
# ssh deploy@IP_VPS  → harus masuk tanpa password
# ssh root@IP_VPS    → harus DITOLAK
```

### 3d. Install fail2ban (auto-ban brute force)

```bash
sudo apt update
sudo apt install -y fail2ban
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
```

---

## STEP 4 — Firewall (UFW)

```bash
sudo apt install -y ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS
sudo ufw enable
sudo ufw status verbose
```

**Port 3001 (NestJS) JANGAN dibuka.** Nanti akses lewat Nginx reverse proxy.

---

## STEP 5 — Pasang Nginx Reverse Proxy

Aplikasi NestJS sekarang bind ke `127.0.0.1` (sudah dipatch di kode). Akses publik lewat Nginx.

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/api.langgananku.shop
```

Isi:
```nginx
server {
    listen 80;
    server_name api.langgananku.shop;

    # Limit ukuran upload (Cloudinary)
    client_max_body_size 10M;

    # Rate limit tambahan di Nginx
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;

    location / {
        limit_req zone=api_limit burst=40 nodelay;

        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Aktifkan + pasang HTTPS:
```bash
sudo ln -s /etc/nginx/sites-available/api.langgananku.shop /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# HTTPS gratis via Certbot
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.langgananku.shop
```

---

## STEP 6 — Deploy NestJS dengan benar

Di VPS (sebagai user `deploy`, BUKAN root):

```bash
cd ~/app/nest-ecommerce-service
git pull
npm ci --omit=dev          # install production deps saja
npm run build

# .env wajib ada di sini (chmod 600 supaya hanya owner yang bisa baca)
chmod 600 .env

# Jalankan via PM2
pm2 start dist/main.js --name api --node-args="--max-old-space-size=512"
pm2 save
pm2 startup    # ikuti instruksi yang muncul
```

`.env` di VPS pastikan ada:
```env
NODE_ENV=production
LISTEN_HOST=127.0.0.1
PORT=3001
# ... kredensial baru
```

---

## STEP 7 — Monitoring

Pasang monitoring CPU sederhana supaya cepat tau kalau ada cryptominer balik lagi:

```bash
# Cek CPU setiap saat
htop

# Atau install monit (auto restart kalau CPU >90% berkelanjutan)
sudo apt install -y monit
```

---

## Checklist Final

- [ ] `.env` lama dirotate semua kredensialnya
- [ ] Project dipindah dari OneDrive
- [ ] User non-root dibuat, SSH key aktif
- [ ] Password & root SSH login disabled
- [ ] fail2ban aktif
- [ ] UFW aktif, hanya 22/80/443
- [ ] Nginx reverse proxy ke 127.0.0.1:3001
- [ ] HTTPS via Certbot
- [ ] PM2 jalan sebagai user `deploy`
- [ ] `NODE_ENV=production` di `.env` VPS
- [ ] `helmet` & `@nestjs/throttler` ter-install (`npm install`)

Kalau semua sudah dicentang, VPS-mu **jauh** lebih aman dari sebelumnya. Cryptominer butuh celah untuk masuk — kalau SSH dikunci dan port tidak exposed, tidak ada pintu masuk.
