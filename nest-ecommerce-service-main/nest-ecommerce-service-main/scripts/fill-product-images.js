#!/usr/bin/env node
/**
 * fill-product-images.js
 *
 * Cari gambar otomatis untuk produk yang belum punya gambar,
 * upload ke Cloudinary, dan update database.
 *
 * Cara pakai:
 *   node scripts/fill-product-images.js
 *
 * Opsi:
 *   --dry-run    Coba tanpa update database
 *   --limit N    Proses maksimal N produk (default: semua)
 *   --delay N    Delay antar produk dalam ms (default: 2000)
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const cloudinary = require('cloudinary').v2;
const https = require('https');
const fs = require('fs');
const path = require('path');

// ── Config ────────────────────────────────────────────────────────────────────

const PROGRESS_FILE = path.join(__dirname, 'fill-images-progress.json');
const DEFAULT_IMAGE = '/images/default-product.png';

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const DELAY_MS = parseInt(args.find(a => a.startsWith('--delay='))?.split('=')[1] ?? '2000');
const LIMIT = parseInt(args.find(a => a.startsWith('--limit='))?.split('=')[1] ?? '999999');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient();

// ── Helpers ───────────────────────────────────────────────────────────────────

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function loadProgress() {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8')).processedIds ?? [];
    }
  } catch (_) {}
  return [];
}

function saveProgress(ids) {
  fs.writeFileSync(
    PROGRESS_FILE,
    JSON.stringify({ processedIds: ids, updatedAt: new Date().toISOString() }, null, 2),
  );
}

function httpsGet(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const options = {
      hostname: parsed.hostname,
      path: parsed.pathname + parsed.search,
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
        ...headers,
      },
      timeout: 15000,
    };

    const req = https.request(options, res => {
      // Follow redirects
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        resolve(httpsGet(res.headers.location, headers));
        return;
      }
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    req.end();
  });
}

// ── Image Search (DuckDuckGo unofficial) ──────────────────────────────────────

async function searchImageUrl(query) {
  try {
    const q = encodeURIComponent(query);

    // Step 1: Ambil VQD token
    const page = await httpsGet(`https://duckduckgo.com/?q=${q}&iax=images&ia=images`);
    const vqdMatch = page.body.match(/vqd=["']?([^"'&\s]+)/);
    if (!vqdMatch) return null;
    const vqd = vqdMatch[1];

    // Step 2: Ambil hasil gambar
    const imgPage = await httpsGet(
      `https://duckduckgo.com/i.js?q=${q}&o=json&vqd=${encodeURIComponent(vqd)}&f=,,,&p=1`,
      { Referer: `https://duckduckgo.com/?q=${q}&iax=images&ia=images` },
    );

    const json = JSON.parse(imgPage.body);
    const results = json?.results ?? [];

    // Coba ambil gambar yang JPEG/PNG dan bukan SVG/GIF
    const best = results.find(r => r.image && /\.(jpe?g|png|webp)/i.test(r.image));
    return best?.image ?? results[0]?.image ?? null;
  } catch (_) {
    return null;
  }
}

// ── Cloudinary URL Upload ─────────────────────────────────────────────────────

async function uploadUrlToCloudinary(imageUrl) {
  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder: process.env.CLOUDINARY_FOLDER_NAME ?? 'products',
      timeout: 30000,
      resource_type: 'image',
      // Hindari duplikat kalau URL sama
      unique_filename: true,
    });
    return result.secure_url;
  } catch (_) {
    return null;
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║     Auto Product Image Filler v1.0       ║');
  console.log('╚══════════════════════════════════════════╝');
  if (DRY_RUN) console.log('⚠️  DRY RUN — database tidak akan diubah');
  console.log('');

  const processedIds = loadProgress();
  console.log(`📋 Sudah diproses sebelumnya : ${processedIds.length} produk`);

  const products = await prisma.product.findMany({
    where: {
      AND: [
        {
          OR: [
            { imageUrl: null },
            { imageUrl: DEFAULT_IMAGE },
          ],
        },
        processedIds.length > 0 ? { id: { notIn: processedIds } } : {},
      ],
    },
    select: {
      id: true,
      name: true,
      brand: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: { name: 'asc' },
    take: LIMIT,
  });

  if (products.length === 0) {
    console.log('✅ Semua produk sudah punya gambar!');
    return;
  }

  const estMin = Math.ceil((products.length * DELAY_MS) / 1000 / 60);
  console.log(`📦 Produk yang perlu gambar : ${products.length}`);
  console.log(`⏱️  Estimasi waktu           : ~${estMin} menit`);
  console.log(`⏸️  Delay antar produk       : ${DELAY_MS}ms`);
  console.log('');
  console.log('─'.repeat(60));

  let success = 0;
  let failed = 0;
  const newProcessedIds = [...processedIds];

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const label = `[${i + 1}/${products.length}]`.padEnd(14);
    const shortName = p.name.length > 38 ? p.name.slice(0, 35) + '…' : p.name;

    process.stdout.write(`${label} ${shortName.padEnd(38)} `);

    // Buat query: "Nama Produk Brand Kategori"
    const queryParts = [p.name];
    if (p.brand?.name) queryParts.push(p.brand.name);
    const query = queryParts.join(' ');

    let cloudinaryUrl = null;

    try {
      const imageUrl = await searchImageUrl(query);

      if (!imageUrl) {
        // Coba ulang tanpa brand
        const retry = p.brand?.name ? await searchImageUrl(p.name) : null;
        if (!retry) {
          console.log('✗ gambar tidak ditemukan');
          failed++;
          newProcessedIds.push(p.id);
          if (i % 10 === 0) saveProgress(newProcessedIds);
          await sleep(DELAY_MS);
          continue;
        }
        cloudinaryUrl = DRY_RUN ? retry : await uploadUrlToCloudinary(retry);
      } else {
        cloudinaryUrl = DRY_RUN ? imageUrl : await uploadUrlToCloudinary(imageUrl);
      }

      if (!cloudinaryUrl) {
        console.log('✗ upload gagal');
        failed++;
      } else {
        if (!DRY_RUN) {
          await prisma.product.update({
            where: { id: p.id },
            data: { imageUrl: cloudinaryUrl },
          });
        }
        console.log('✓');
        success++;
      }
    } catch (err) {
      console.log(`✗ ${err.message?.slice(0, 40)}`);
      failed++;
    }

    newProcessedIds.push(p.id);

    // Simpan progress setiap 10 produk (skip di dry-run)
    if (!DRY_RUN && (i + 1) % 10 === 0) {
      saveProgress(newProcessedIds);
      const pct = Math.round(((i + 1) / products.length) * 100);
      const remMin = Math.ceil(((products.length - i - 1) * DELAY_MS) / 1000 / 60);
      console.log(`   ↳ Progress: ${pct}% | Sisa: ~${remMin} menit`);
    }

    await sleep(DELAY_MS);
  }

  if (!DRY_RUN) saveProgress(newProcessedIds);

  console.log('─'.repeat(60));
  console.log('');
  console.log(`✅ Selesai!`);
  console.log(`   Berhasil : ${success} produk`);
  console.log(`   Gagal    : ${failed} produk`);
  if (failed > 0) {
    console.log(`   Tip: Jalankan ulang script — produk yang gagal akan dicoba lagi`);
  }
  console.log('');
}

main()
  .catch(async err => {
    console.error('\n❌ Fatal error:', err.message);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
