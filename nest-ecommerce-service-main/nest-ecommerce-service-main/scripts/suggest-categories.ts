import { PrismaClient } from "@prisma/client";

// Kategori candidate dengan keyword-keyword umum (lowercase)
// Order matters: cek dari kategori yang lebih spesifik dulu
const CATEGORY_RULES: { name: string; keywords: string[] }[] = [
    { name: "Susu Bayi & Formula", keywords: ["sgm", "dancow", "lactogen", "bebelac", "nutrilon", "nan ", "nestle nan", "morinaga", "frisian", "milna", "promina", "cerelac", "sun "] },
    { name: "Susu Cair & Bubuk", keywords: ["susu", "milk", "ultra", "indomilk", "real good", "frisian flag", "bear brand", "kental manis", "skm", "creamer"] },
    { name: "Mie Instan", keywords: ["indomie", "mie sedaap", "sarimi", "supermi", "pop mie", "mie ", "instant noodle", "lemonilo"] },
    { name: "Kopi", keywords: ["kopi", "coffee", "nescafe", "torabika", "abc kopi", "kapal api", "luwak", "tora", "indocafe", "good day"] },
    { name: "Teh", keywords: ["teh", "tea", "sariwangi", "sosro", "teh celup", "teh kotak", "teh pucuk", "tjap"] },
    { name: "Air Mineral & Minuman", keywords: ["aqua", "le minerale", "vit ", "club ", "ades ", "nestle pure", "pristine", "amidis", "cleo"] },
    { name: "Minuman Ringan", keywords: ["coca cola", "fanta", "sprite", "pepsi", "pocari", "mizone", "isotonic", "you c1000", "frestea", "teh botol", "buavita", "minute maid", "floridina", "ale ale", "nu green tea"] },
    { name: "Snack & Cemilan", keywords: ["chitato", "lay", "potabee", "taro", "qtela", "cheetos", "doritos", "pringles", "richeese", "japota", "kusuka", "snack", "keripik", "rengginang", "kerupuk", "kacang", "kuaci"] },
    { name: "Biskuit & Wafer", keywords: ["roma", "khong guan", "biskuat", "oreo", "tango", "nissin", "good time", "selamat", "marie", "wafer", "biskuit", "monde", "regal", "kraker"] },
    { name: "Coklat & Permen", keywords: ["silverqueen", "delfi", "cadbury", "coklat", "chocolate", "kitkat", "milo cube", "permen", "candy", "fox", "mentos", "kopiko"] },
    { name: "Sabun Mandi", keywords: ["lifebuoy", "lux ", "dove", "biore", "shinzui", "nuvo", "sabun mandi", "giv ", "citra ", "harmony"] },
    { name: "Shampoo & Conditioner", keywords: ["clear ", "pantene", "sunsilk", "rejoice", "tresemme", "loreal", "shampoo", "shampo", "conditioner", "dove sh", "head shoulder", "emeron"] },
    { name: "Pasta Gigi & Mulut", keywords: ["pepsodent", "close up", "formula", "ciptadent", "sensodyne", "pasta gigi", "siwak", "listerine", "polident"] },
    { name: "Deterjen & Pencuci", keywords: ["rinso", "attack", "daia", "molto", "downy", "soklin", "deterjen", "sunlight", "mama lemon", "mama lime", "wipol", "vixal", "porstex", "harpic", "stella", "kispray", "bayclin"] },
    { name: "Skincare & Kosmetik", keywords: ["pond", "olay", "garnier", "wardah", "emina", "scarlett", "vaseline", "nivea", "marina", "citra body", "lotion", "moisturizer", "bedak", "lipstick", "lipstik", "maskara", "foundation", "make up", "deodorant", "deodoran", "napoleon"] },
    { name: "Popok & Pembalut", keywords: ["mamypoko", "merries", "huggies", "pampers", "sweety", "popok", "diaper", "softex", "laurier", "charm", "pembalut", "kotex"] },
    { name: "Tisu & Pembersih", keywords: ["paseo", "tessa", "nice", "tisu", "tissue", "napkin", "kapas", "cotton bud"] },
    { name: "Bumbu Dapur & Saus", keywords: ["abc kecap", "kecap", "abc sambal", "saus", "sauce", "ketchup", "royco", "masako", "sasa", "ajinomoto", "mecin", "garam", "merica", "lada", "bumbu", "totole", "kaldu"] },
    { name: "Minyak Goreng", keywords: ["minyak", "filma", "bimoli", "sania", "sunco", "tropical", "fortune", "rose brand minyak", "fitri "] },
    { name: "Beras & Sembako", keywords: ["beras", "rice", "tepung", "terigu", "gula", "telur"] },
    { name: "Sereal & Sarapan", keywords: ["sereal", "cereal", "koko krunch", "honey star", "cornflakes", "energen", "oatmeal", "quaker", "havermut"] },
    { name: "Roti & Selai", keywords: ["sari roti", "roti", "bread", "selai", "jam", "morin", "mariza", "skippy", "nutella", "ovomaltine"] },
    { name: "Ikan & Daging Kaleng", keywords: ["abc sarden", "sarden", "sardine", "kornet", "corned", "tuna kaleng", "abc sosis", "sosis"] },
    { name: "Pengharum & Perawatan Rumah", keywords: ["baygon", "hit ", "vape", "force magic", "stella ", "glade", "ambipur", "kayu putih", "minyak telon", "balsem", "freshcare"] },
];

async function main() {
    const prisma = new PrismaClient();
    try {
        console.log("Fetching all products...");
        const products = await prisma.product.findMany({
            select: { id: true, name: true, code: true },
        });
        console.log(`Total products: ${products.length}\n`);

        const buckets = new Map<string, { count: number; samples: string[] }>();
        const uncategorized: string[] = [];

        for (const p of products) {
            const name = (p.name || "").toLowerCase();
            let matched: string | null = null;

            for (const rule of CATEGORY_RULES) {
                if (rule.keywords.some((kw) => name.includes(kw))) {
                    matched = rule.name;
                    break;
                }
            }

            if (matched) {
                if (!buckets.has(matched)) buckets.set(matched, { count: 0, samples: [] });
                const b = buckets.get(matched)!;
                b.count++;
                if (b.samples.length < 3) b.samples.push(p.name);
            } else {
                uncategorized.push(p.name);
            }
        }

        const sorted = Array.from(buckets.entries()).sort((a, b) => b[1].count - a[1].count);

        console.log("╔════════════════════════════════════════════════════════════╗");
        console.log("║           SUGGESTED CATEGORIES & SAMPLES                    ║");
        console.log("╚════════════════════════════════════════════════════════════╝\n");

        let totalCategorized = 0;
        for (const [cat, data] of sorted) {
            console.log(`📦 ${cat}: ${data.count} produk`);
            data.samples.forEach((s) => console.log(`    • ${s}`));
            console.log();
            totalCategorized += data.count;
        }

        console.log("════════════════════════════════════════════");
        console.log(`Total categorized:   ${totalCategorized} / ${products.length}`);
        console.log(`Uncategorized:       ${uncategorized.length}`);
        console.log("════════════════════════════════════════════\n");

        if (uncategorized.length > 0) {
            console.log("Sample uncategorized (10 acak):");
            const shuffled = uncategorized.sort(() => Math.random() - 0.5).slice(0, 10);
            shuffled.forEach((n) => console.log(`  • ${n}`));
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
