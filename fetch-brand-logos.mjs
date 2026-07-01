/**
 * Script: fetch-brand-logos.mjs
 * Cari logo brand di DuckDuckGo Images → upload ke Cloudinary → update DB
 *
 * Cara pakai:
 *   node fetch-brand-logos.mjs
 *   node fetch-brand-logos.mjs --dry-run   (lihat hasil tanpa update DB)
 */

import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import https from "https";
import http from "http";

// ─── Config ─────────────────────────────────────────────────────────────────
const DATABASE_URL =
  "postgresql://postgres.wevslzspyvqvruqqzmlt:Banyuurip24%23%2A@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true";
const CLOUD_NAME = "dsagnr9aw";
const API_KEY = "159299234259578";
const API_SECRET = "KPG4QC08bwEMa2P7OAZzjfeo9WM";
const FOLDER = "ecommerce-doc";
const DRY_RUN = process.argv.includes("--dry-run");
const DELAY_MS = 1500; // jeda antar brand agar tidak diblokir DuckDuckGo

// ─── Init ────────────────────────────────────────────────────────────────────
cloudinary.config({ cloud_name: CLOUD_NAME, api_key: API_KEY, api_secret: API_SECRET });
const prisma = new PrismaClient({ datasources: { db: { url: DATABASE_URL } } });

// ─── Helper: sleep ──────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Helper: HTTP GET dengan redirect ───────────────────────────────────────
function fetchUrl(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https") ? https : http;
    const req = mod.get(url, { headers: { "User-Agent": "Mozilla/5.0", ...headers } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        return fetchUrl(res.headers.location, headers).then(resolve).catch(reject);
      }
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode, body: data, headers: res.headers }));
    });
    req.on("error", reject);
    req.setTimeout(10000, () => { req.destroy(); reject(new Error("timeout")); });
  });
}

// ─── Helper: download buffer ─────────────────────────────────────────────────
function downloadBuffer(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith("https") ? https : http;
    const req = mod.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
        return downloadBuffer(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ buffer: Buffer.concat(chunks), contentType: res.headers["content-type"] || "" }));
    });
    req.on("error", reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error("timeout")); });
  });
}

// ─── DuckDuckGo image search ─────────────────────────────────────────────────
async function searchLogoUrl(brandName) {
  const query = `logo ${brandName}`;
  const encoded = encodeURIComponent(query);

  // Step 1: ambil vqd token
  const page = await fetchUrl(`https://duckduckgo.com/?q=${encoded}&iax=images&ia=images`);
  const vqdMatch = page.body.match(/vqd=["']?([^"'&\s]+)["']?/);
  if (!vqdMatch) throw new Error("vqd not found");
  const vqd = vqdMatch[1];

  // Step 2: request image results
  const imgUrl = `https://duckduckgo.com/i.js?q=${encoded}&vqd=${vqd}&o=json&p=1&s=0&f=,,,,,&l=us-en`;
  const imgRes = await fetchUrl(imgUrl, { Referer: "https://duckduckgo.com/" });
  const json = JSON.parse(imgRes.body);

  if (!json.results || json.results.length === 0) return null;

  // Ambil hasil pertama yang berupa PNG/JPG/WEBP dan bukan SVG inline
  for (const r of json.results.slice(0, 5)) {
    const src = r.image;
    if (!src || src.startsWith("data:")) continue;
    if (/\.(png|jpg|jpeg|webp)/i.test(src) || r.type?.includes("image")) {
      return src;
    }
  }
  return json.results[0]?.image ?? null;
}

// ─── Upload ke Cloudinary via buffer ─────────────────────────────────────────
async function uploadToCloudinary(imageUrl, brandName) {
  const { buffer, contentType } = await downloadBuffer(imageUrl);
  const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
  const publicId = `brand_${brandName.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${Date.now()}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: FOLDER, public_id: publicId, resource_type: "image", format: ext },
      (err, result) => (err ? reject(err) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const brands = await prisma.brand.findMany({
    where: {
      OR: [
        { logoUrl: "/images/default-brand-logo.png" },
        { logoUrl: null },
      ],
    },
    orderBy: { name: "asc" },
  });

  console.log(`\n🔍 Total brand tanpa logo: ${brands.length}`);
  if (DRY_RUN) console.log("⚠️  DRY RUN — tidak ada perubahan DB\n");

  let success = 0, failed = 0;

  for (let i = 0; i < brands.length; i++) {
    const brand = brands[i];
    const prefix = `[${i + 1}/${brands.length}]`;
    process.stdout.write(`${prefix} ${brand.name} ... `);

    try {
      const imgUrl = await searchLogoUrl(brand.name);
      if (!imgUrl) {
        console.log("❌ tidak ditemukan");
        failed++;
        continue;
      }

      if (DRY_RUN) {
        console.log(`✅ (dry) ${imgUrl.slice(0, 80)}`);
        success++;
      } else {
        const cloudUrl = await uploadToCloudinary(imgUrl, brand.name);
        await prisma.brand.update({ where: { id: brand.id }, data: { logoUrl: cloudUrl } });
        console.log(`✅ ${cloudUrl.slice(0, 70)}`);
        success++;
      }
    } catch (err) {
      console.log(`❌ error: ${err.message}`);
      failed++;
    }

    await sleep(DELAY_MS);
  }

  console.log(`\n📊 Selesai — berhasil: ${success}, gagal: ${failed}`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
