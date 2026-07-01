import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";

const SEEDER_USER = "seeder-script";
const FALLBACK_CATEGORY = "Lainnya";

// Order matters: kategori spesifik harus didefinisikan SEBELUM yang lebih umum.
// Contoh: "Susu Bayi" sebelum "Susu Cair" supaya "cerelac" gak masuk "Susu Cair".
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

async function main() {
    const apply = process.argv.includes("--apply");
    const force = process.argv.includes("--force");
    const mode = `${apply ? "APPLY" : "DRY-RUN"}${force ? " + FORCE (re-categorize all)" : ""}`;

    console.log("════════════════════════════════════════════");
    console.log(`Auto-Assign Categories — Mode: ${mode}`);
    console.log("════════════════════════════════════════════\n");

    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: { id: true, name: true, categoryId: true },
        });
        console.log(`Total products: ${products.length}`);
        const noCategoryYet = products.filter((p) => !p.categoryId);
        console.log(`Without category: ${noCategoryYet.length}`);
        if (force) {
            console.log(`Mode FORCE: will also re-categorize ${products.length - noCategoryYet.length} products with existing category`);
        }
        console.log();

        const groups = new Map<string, string[]>(); // categoryName -> productIds[]
        const uncategorized: { id: string; name: string; hadCategory: boolean }[] = [];
        const productsToProcess = force ? products : noCategoryYet;

        for (const p of productsToProcess) {
            const lcName = (p.name || "").toLowerCase();
            let matched: string | null = null;
            for (const rule of CATEGORY_RULES) {
                if (rule.keywords.some((kw) => lcName.includes(kw))) {
                    matched = rule.name;
                    break;
                }
            }
            // Catch-all: kalau tidak match aturan apapun, masuk "Lainnya"
            // KECUALI di force mode dan produk sudah punya kategori (biarkan kategori lama)
            if (!matched && !p.categoryId) {
                matched = FALLBACK_CATEGORY;
            }

            if (matched) {
                if (!groups.has(matched)) groups.set(matched, []);
                groups.get(matched)!.push(p.id);
            } else {
                // Force mode, produk sudah punya kategori, gak match keyword baru → skip (keep old)
                uncategorized.push({ id: p.id, name: p.name, hadCategory: !!p.categoryId });
            }
        }

        const skippedHaveCategory = uncategorized.filter((u) => u.hadCategory).length;
        const trulyUncategorized = uncategorized.filter((u) => !u.hadCategory).length;

        console.log("Assignment plan:");
        const planned = Array.from(groups.entries()).sort((a, b) => b[1].length - a[1].length);
        let totalAssign = 0;
        for (const [cat, ids] of planned) {
            console.log(`  📦 ${cat.padEnd(35)} → ${ids.length} produk`);
            totalAssign += ids.length;
        }
        console.log(`\n  Total to assign: ${totalAssign}`);
        console.log(`  Skipped (no match, kept old category): ${skippedHaveCategory}`);
        console.log(`  Truly uncategorized (no match + no category): ${trulyUncategorized}\n`);

        if (!apply) {
            console.log("════════════════════════════════════════════");
            console.log("DRY-RUN: No changes applied.");
            console.log("Run with --apply to execute.");
            console.log("════════════════════════════════════════════");
            return;
        }

        console.log("Step 1: Create missing categories");
        const wantedCatNames = Array.from(groups.keys());
        const existingCats = await prisma.category.findMany({
            where: { name: { in: wantedCatNames } },
            select: { id: true, name: true },
        });
        const catMap = new Map<string, string>(existingCats.map((c) => [c.name, c.id]));
        const newCats = wantedCatNames.filter((n) => !catMap.has(n));
        if (newCats.length > 0) {
            const newCatsData = newCats.map((name) => ({
                id: uuidv4(),
                name,
                createdBy: SEEDER_USER,
            }));
            await prisma.category.createMany({ data: newCatsData, skipDuplicates: true });
            for (const c of newCatsData) catMap.set(c.name, c.id);
            console.log(`  ✓ Created ${newCats.length} new categories`);
        } else {
            console.log(`  No new categories needed`);
        }
        console.log();

        console.log("Step 2: Assign products to categories");
        for (const [catName, ids] of planned) {
            const catId = catMap.get(catName);
            if (!catId) continue;
            const result = await prisma.product.updateMany({
                where: { id: { in: ids } },
                data: { categoryId: catId, updatedBy: SEEDER_USER },
            });
            console.log(`  ${catName.padEnd(35)} → ${result.count} produk linked`);
        }

        console.log("\n════════════════════════════════════════════");
        console.log("✓ DONE!");
        console.log(`  Categories created: ${newCats.length}`);
        console.log(`  Products assigned:  ${totalAssign}`);
        console.log(`  Skipped (kept old category): ${skippedHaveCategory}`);
        console.log(`  Truly uncategorized: ${trulyUncategorized}`);
        console.log("════════════════════════════════════════════");

        const trulyUncatList = uncategorized.filter((u) => !u.hadCategory);
        if (trulyUncatList.length > 0) {
            console.log("\nSample 15 truly uncategorized (untuk manual / rule tambahan):");
            const shuffled = trulyUncatList.sort(() => Math.random() - 0.5).slice(0, 15);
            shuffled.forEach((p) => console.log(`  • ${p.name}`));
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
