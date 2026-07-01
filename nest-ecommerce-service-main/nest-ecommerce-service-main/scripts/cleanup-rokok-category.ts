import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";

const SEEDER_USER = "cleanup-script";
const FALLBACK_CATEGORY = "Lainnya";
const TARGET_CATEGORY_TO_REMOVE = "Rokok";

// Override khusus: produk dengan nama mengandung keyword ini DIPAKSA ke kategori target.
// Dipakai untuk fix produk yang ke-match keyword rokok secara false-positive (misal Napoleon deodorant).
const FORCED_OVERRIDES: { matchKeyword: string; targetCategory: string }[] = [
    { matchKeyword: "napoleon", targetCategory: "Skincare & Kosmetik" },
];

// Re-classification rules tanpa kategori Rokok (sinkron dengan assign-categories.ts setelah cleanup).
const CATEGORY_RULES: { name: string; keywords: string[] }[] = [
    { name: "Madu", keywords: ["madu d-", "madu tj", "madu murni", "madu hutan", " madu ", "madu nusantara", "madu uray"] },
    { name: "Es Krim", keywords: ["cornetto", "paddle pop", "paddel pop", "walls ", "walls,", "wall's", "feast ", "solero", "magnum ", "aice ", "joyday"] },
    { name: "Yogurt", keywords: ["yogurt", "cimory yogurt", "amani yogurt", "biokul", "heavenly blush"] },
    { name: "Vitamin & Suplemen", keywords: ["blackmores", "fatigon", "imboost", "redoxon", "enervon", "vitamin", "suplemen", "stimuno", "neurobion", "becom", "cdr", "calcium", "kalsium", "ester c", "collagena"] },
    { name: "Obat-obatan", keywords: ["paramex", "panadol", "bodrex", "decolgen", "obat batuk", "obh", "konidin", "antimo", "tolak angin", "antangin", "promag", "diapet", "entrostop", "betadine", "hansaplas", "demam", "salonpas", "counterpain", "voltaren", "hot in", "minyak gosok", "transpulmin", "mixagrip", "intunal", "ultraflu", "procold", "komix", "woshi woshi", "fresh care", "freshcare", "kunyit asam", "jahe wangi", "larutan b", "larutan c", "panjang jiwo", "gpu krim", "evita"] },
    { name: "Susu Bayi & Formula", keywords: ["sgm", "dancow", "lactogen", "bebelac", "nutrilon", "nan ", "morinaga", "frisian", "milna", "promina", "cerelac", " sun ", "boneeto"] },
    { name: "Susu Dewasa & Lansia", keywords: ["anlene", "ensure", "entrasol", "produgen", "milo dewasa", "boost", "calcimex"] },
    { name: "Susu Cair & Bubuk", keywords: ["susu", "indomilk", "real good", "frisian flag", "bear brand", "kental manis", " skm ", "creamer", "cimory uht", "milk life", "clevo", "ultra milk", "ff purefarm", "ff cokelat", "oatside", "gizzi uht", "carnation", "dairy champ", "milo 3in1", "milo activgo", "blue bell"] },
    { name: "Keju & Olahan Susu", keywords: ["prochiz", "kraft cheese", "kraft keju", "keju cheddar"] },
    { name: "Mentega & Margarin", keywords: ["blue band", "blueband", "palmboom", "simas margarin", "margarine", "margarin"] },
    { name: "Mie Instan", keywords: ["indomie", "mie sedaap", "sedaap ayam", "sedaap baked", "sedaap cup", "sedaap ramen", "sedaap white", "sarimi", "supermi", "pop mie", " mie ", "lemonilo", "mie goreng", "mie kuah", "bihun jagung", "bihun goreng", "mie kremezz", "mi kering", "mi krispi", "pop spageti", "wow spageti", "wow sageti", "sukses's"] },
    { name: "Kopi", keywords: ["kopi", "coffee", "nescafe", "torabika", "abc kopi", "abc mocca", "kapal api", "luwak coff", "tora ", "indocafe", "good day", "caffino", "scafe", "gd moccacinno", "gd chococinno"] },
    { name: "Teh", keywords: ["teh ", "tea ", "sariwangi", "sosro", "teh celup", "teh kotak", "teh pucuk", "tjap", "green tea", "tehnya", " teh", "tong tji"] },
    { name: "Air Mineral", keywords: ["aqua", "le minerale", "vit ", "club ", "ades ", "pristine", "amidis", "cleo", "nestle pure", "nataku"] },
    { name: "Minuman Ringan & Isotonik", keywords: ["coca cola", "fanta", "sprite", "pepsi", "pocari", "mizone", "isotonic", "you c1000", "you c-1000", "frestea", "teh botol", "buavita", "minute maid", "floridina", "ale ale", "nu green tea", "nu apple", "sunkist", "cap panda", "cocobit"] },
    { name: "Minuman Serbuk & Sirup", keywords: ["marimas", "nutrisari", "pop ice", "good day refill", "milo refill", "milo s", "chocolatos", "sirup ", "syrup", "abc sirup", "marjan", "freezz", "okky jelly", "okky koko", "tini wb", "tini ", "fulvita", "kara nata", "nutrijell", "agar", "jelly", " sari ", "abc squash", "alangsari", "sukari", "te sate", "gd freeze", "gd vanilla", "milkita", "milkimas", "gowell", "sayang ori", "sayang rose", "splite", "split sak", "amh kambing", "scafe ", "ramene"] },
    { name: "Snack & Cemilan", keywords: ["chitato", " lay", "potabee", "taro", "qtela", "cheetos", "doritos", "pringles", "richeese", "japota", "kusuka", "snack", "keripik", "rengginang", "kerupuk", "kacang", "kuaci", "stick balls", "nabati", "twistko", "momogi", "potato", "krip ", "krip-", "pocky", "chiki", "oishi", "garuda", "nextar", "mayasi", "klik ", "klop ", "makaroni", "sukro", "trenz", "tokinori", "tricks", "walens", "wafello", "zen bar", "dilan", "ting-ting", "smax", "lotte toppo", "gery", "kokola", "kg malkist", "krezz", "tanggo", "chocochip", "oops star", "lemonia", "imperial", "richoco", "saltcheese", "ritz cheese", "pop spageti", "ramene gonet", "putri panda", "swallow ball", "swan ", "kacang hijau", "delbis", "jago choco", "jaz1", "jagoan neon", "kobe tp", "mounta", "nori bbq", "panda chase", "spaghetti", "trix ", "feast mini", "ind.opor", "kalpa", "katom", "ns see"] },
    { name: "Biskuit & Wafer", keywords: ["roma", "khong guan", "biskuat", "oreo", "tango", "nissin", "good time", "selamat", "marie ", "wafer", "biskuit", "monde", "regal", "kraker", "richeese rolls", "biskit", "biscuit", "deli croissant", "cookies", "wafello", "klik crackers"] },
    { name: "Coklat & Permen", keywords: ["silverqueen", "delfi", "cadbury", "coklat", "chocolate", "kitkat", "milo cube", "permen", "candy", " fox ", "mentos", "kopiko", "yupi", "lolipop", "marshmallow", "alpenliebe", "relaxa", "davos mint", "super zuper", "milkita bites", "ramene gonet", "lovy chocobutter", "cloud 9", "happydent", "chacha", "better box"] },
    { name: "Sabun Mandi", keywords: ["lifebuoy", "lifebouy", "lux ", "dove ", "biore", "shinzui", "nuvo", "sabun mandi", "giv ", "citra ", "harmony", "jf sulfur", "asepso", "medicare", "skin guard", "dettol bs", "dettol b sabun", "dettol bw", "dettol all", "sabun colek", "sabun bdl", "sabun kita", "sabun sayang", "fair&lovely bodywash"] },
    { name: "Shampoo & Conditioner", keywords: ["clear ", "pantene", "sunsilk", "rejoice", "tresemme", "loreal", "shampoo", "shampo", "conditioner", "head shoulder", "emeron", "natur sh", "selsun", "zinc sh", "cusson hair"] },
    { name: "Pasta Gigi & Sikat", keywords: ["pepsodent", "close up", "ciptadent", "sensodyne", "pasta gigi", "siwak", "listerine", "polident", "formula sikat", "formula curve", "sikat gigi", "oral b", "sikat oral", "sikat systema", "tancho pomade"] },
    { name: "Deterjen & Pencuci", keywords: ["rinso", "attack", "daia", "molto", "downy", "soklin", "deterjen", "sunlight", "mama lemon", "mama lime", "wipol", "vixal", "porstex", "harpic", "stella ", "kispray", "bayclin", "totol", "pemutih", "boom cair", "ekonomi p.liquid", "sk bio-matic", "sosoft", "gentle gen", "vanish", "wiz24", "wizz stain", "superpell", "hemart", "ngejoss", "sos lantai", "sos orange", "sos pine"] },
    { name: "Skincare & Kosmetik", keywords: ["pond", "olay", "garnier", "wardah", "emina", "scarlett", "vaseline", "nivea", "marina", "citra body", "lotion", "moisturizer", "bedak", "lipstick", "lipstik", "maskara", "foundation", "make up", "caladine", "cussons b.", "cussons pow", "implora", "pixy", "viva ", "fanbo", "pucelle", "hand cream", "facial wash", "facial foam", "toner", "essence", "pigeon ff", "pigeon teens", "johnson", "my baby", "fres hijab", "khaf face", "khaf wash", "khaf suncreen", "khaf sunscreen", "purbasari", "posh men", "vitalis", "sariayu", "barber daily", "na'eem hbl", "bagus fresh", "mkp roll", "deodorant", "deodoran", "napoleon"] },
    { name: "Popok & Pembalut", keywords: ["mamypoko", "merries", "huggies", "pampers", "sweety", "popok", "diaper", "softex", "laurier", "charm", "pembalut", "kotex", "protex ", "hers protex", "laulier", "moko moko"] },
    { name: "Tisu & Pembersih", keywords: ["paseo", "tessa", "nice ", "tisu", "tissue", "napkin", "kapas", "cotton bud", "huki", "wet wipes", "tisu basah", "green tissu", "montiss", "multi facial"] },
    { name: "Bumbu Dapur & Saus", keywords: ["abc kecap", "kecap", "abc sambal", "saus", "sauce", "ketchup", "royco", "masako", "sasa", "ajinomoto", "mecin", "garam", "merica", "lada", "bumbu", "totole", "kaldu", "indofood sambal", "sambal", "del monte", "heinz tomato", "kecap manis", "saori", "bango", "racik", "ind.opor", "santan", "kating "] },
    { name: "Minyak Goreng", keywords: ["minyak goreng", "filma", "bimoli", "sania", "sunco", "tropical", "fortune ", "rose brand minyak", "fitri ", "sovia", "kunci mas", "minyak kita", "minyak bintang", "minyak merkita", "minyak rizki"] },
    { name: "Minyak Gosok & Aromaterapi", keywords: ["minyak telon", "minyak tawon", "minyak sereh", "minyak hb", "minyak urut", "minyak kayu", "minyak gosok"] },
    { name: "Beras & Sembako", keywords: ["beras", " rice ", "tepung", "terigu", "gula ", "telur", "ketan", "kacang hijau", "kacang merah"] },
    { name: "Sereal & Sarapan", keywords: ["sereal", "cereal", "koko krunch", "honey star", "cornflakes", "energen", "oatmeal", "quaker", "havermut", "milo cereal"] },
    { name: "Roti & Selai", keywords: ["sari roti", "roti", "bread", "selai", "morin", "mariza", "skippy", "nutella", "ovomaltine", "meses", "messes", "pudding"] },
    { name: "Ikan & Daging Kaleng", keywords: ["abc sarden", "sarden", "sardine", "kornet", "corned", "tuna kaleng", "abc sosis", "sosis", "bakso", "apetito"] },
    { name: "Pengharum & Perawatan Rumah", keywords: ["baygon", "hit ", "vape ", "force magic", "stella ", "glade", "ambipur", "kayu putih", "balsem", "freshcare", "soffell", "autan", "stella matic", "pengharum", "bay fresh", "lavenda fresh", "swallow deodorizer", "swallow fruit fresh", "swallow ball apple"] },
    { name: "Peralatan & Rumah Tangga", keywords: ["rafia", "kresek", "hanger", "pengaris", "penggaris", "spons", "kuskus", "bagus 300gr", "bagus citronrlla", "bagus plastik", "bagus revill", "bagus sabut", "bagus stainless", "bagus white", "dahlia tcb", "swan ", "alkaline", "battery", "baterai", "lampu", "kawat"] },
];

function classify(name: string): string {
    const lc = name.toLowerCase();

    // Step 1: forced overrides menang duluan (Napoleon dst).
    for (const o of FORCED_OVERRIDES) {
        if (lc.includes(o.matchKeyword)) return o.targetCategory;
    }

    // Step 2: keyword matching biasa.
    for (const rule of CATEGORY_RULES) {
        if (rule.keywords.some((kw) => lc.includes(kw))) return rule.name;
    }

    // Step 3: fallback.
    return FALLBACK_CATEGORY;
}

async function main() {
    const apply = process.argv.includes("--apply");
    const mode = apply ? "APPLY" : "DRY-RUN";

    console.log("════════════════════════════════════════════════════════════");
    console.log(`  Cleanup Kategori "${TARGET_CATEGORY_TO_REMOVE}" — Mode: ${mode}`);
    console.log("════════════════════════════════════════════════════════════\n");

    const prisma = new PrismaClient();
    try {
        // 1. Cek kategori Rokok di DB.
        const rokokCat = await prisma.category.findUnique({
            where: { name: TARGET_CATEGORY_TO_REMOVE },
            include: { products: { select: { id: true, name: true } } },
        });

        // 2. Cari produk Napoleon di DB (di kategori manapun) untuk dipindah ke Skincare.
        const napoleonProducts = await prisma.product.findMany({
            where: {
                name: { contains: "napoleon", mode: "insensitive" },
            },
            select: {
                id: true,
                name: true,
                category: { select: { id: true, name: true } },
            },
        });

        console.log(`Produk Napoleon ditemukan: ${napoleonProducts.length}`);
        if (napoleonProducts.length > 0) {
            napoleonProducts.forEach((p) => {
                console.log(`  • ${p.name}  [kategori saat ini: ${p.category?.name ?? "—"}]`);
            });
        }
        console.log();

        if (!rokokCat) {
            console.log(`Kategori "${TARGET_CATEGORY_TO_REMOVE}" tidak ada di DB.\n`);
        } else {
            console.log(`Produk di kategori "${TARGET_CATEGORY_TO_REMOVE}": ${rokokCat.products.length}`);
            rokokCat.products.forEach((p) => console.log(`  • ${p.name}`));
            console.log();
        }

        // 3. Bangun reclassification plan.
        const allTargets = new Map<string, { id: string; name: string }>();
        for (const p of napoleonProducts) allTargets.set(p.id, { id: p.id, name: p.name });
        if (rokokCat) {
            for (const p of rokokCat.products) allTargets.set(p.id, { id: p.id, name: p.name });
        }

        if (allTargets.size === 0) {
            console.log("Tidak ada produk yang perlu di-reclassify.");
            if (rokokCat && apply) {
                await prisma.category.delete({ where: { id: rokokCat.id } });
                console.log(`✓ Kategori "${TARGET_CATEGORY_TO_REMOVE}" kosong, dihapus.`);
            }
            return;
        }

        const plan = new Map<string, string[]>(); // catName -> productIds[]
        const planDetail: { id: string; name: string; toCategory: string }[] = [];

        for (const [, p] of allTargets) {
            const target = classify(p.name);
            if (!plan.has(target)) plan.set(target, []);
            plan.get(target)!.push(p.id);
            planDetail.push({ id: p.id, name: p.name, toCategory: target });
        }

        console.log("─────── Reclassification plan ───────");
        for (const [cat, ids] of Array.from(plan.entries()).sort((a, b) => b[1].length - a[1].length)) {
            console.log(`  📦 ${cat}: ${ids.length} produk`);
        }
        console.log();
        console.log("─────── Detail per produk ───────");
        for (const d of planDetail) {
            console.log(`  • ${d.name}  →  ${d.toCategory}`);
        }
        console.log();

        if (!apply) {
            console.log("════════════════════════════════════════════════════════════");
            console.log("DRY-RUN: belum ada perubahan. Jalankan dengan --apply untuk eksekusi.");
            console.log("════════════════════════════════════════════════════════════");
            return;
        }

        // 4. Pastikan kategori target ada (kalau belum, bikin).
        console.log("Step 1: Pastikan kategori tujuan ada di DB");
        const wantedCatNames = Array.from(plan.keys());
        const existingCats = await prisma.category.findMany({
            where: { name: { in: wantedCatNames } },
            select: { id: true, name: true },
        });
        const catMap = new Map<string, string>(existingCats.map((c) => [c.name, c.id]));
        const newCatNames = wantedCatNames.filter((n) => !catMap.has(n));
        if (newCatNames.length > 0) {
            const newCatsData = newCatNames.map((name) => ({
                id: uuidv4(),
                name,
                createdBy: SEEDER_USER,
            }));
            await prisma.category.createMany({ data: newCatsData, skipDuplicates: true });
            for (const c of newCatsData) catMap.set(c.name, c.id);
            console.log(`  ✓ Bikin ${newCatNames.length} kategori baru: ${newCatNames.join(", ")}`);
        } else {
            console.log("  Semua kategori tujuan sudah ada.");
        }
        console.log();

        // 5. Reassign produk.
        console.log("Step 2: Reassign produk ke kategori baru");
        let totalUpdated = 0;
        for (const [catName, ids] of plan) {
            const catId = catMap.get(catName);
            if (!catId) continue;
            const result = await prisma.product.updateMany({
                where: { id: { in: ids } },
                data: { categoryId: catId, updatedBy: SEEDER_USER },
            });
            console.log(`  ${catName}: ${result.count} produk dipindah`);
            totalUpdated += result.count;
        }
        console.log();

        // 6. Hapus kategori Rokok.
        if (rokokCat) {
            console.log("Step 3: Hapus kategori Rokok");
            const remaining = await prisma.product.count({ where: { categoryId: rokokCat.id } });
            if (remaining > 0) {
                console.log(`  ⚠ Masih ada ${remaining} produk di kategori Rokok, batalkan delete.`);
            } else {
                await prisma.category.delete({ where: { id: rokokCat.id } });
                console.log(`  ✓ Kategori "${TARGET_CATEGORY_TO_REMOVE}" dihapus.`);
            }
        }

        console.log("\n════════════════════════════════════════════════════════════");
        console.log("✓ SELESAI");
        console.log(`  Produk dipindah: ${totalUpdated}`);
        console.log("════════════════════════════════════════════════════════════");
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err);
    process.exit(1);
});
