import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

// Read-only dump of product names/weights so we can analyze naming patterns
// before any normalization. Writes a TSV next to this script.
async function main() {
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            select: {
                code: true,
                name: true,
                weight: true,
                weightUnit: true,
                unit: true,
                price: true,
            },
            orderBy: { name: "asc" },
        });

        console.log(`Total products: ${products.length}`);

        const lines = ["code\tname\tweight\tweightUnit\tunit\tprice"];
        for (const p of products) {
            lines.push(
                [
                    p.code ?? "",
                    p.name,
                    p.weight ?? "",
                    p.weightUnit ?? "",
                    p.unit ?? "",
                    p.price ?? "",
                ].join("\t"),
            );
        }

        const out = path.join(__dirname, "products-dump.tsv");
        fs.writeFileSync(out, lines.join("\n"), "utf8");
        console.log(`Wrote: ${out}`);

        // Quick stats on weight distribution
        const weightCounts = new Map<string, number>();
        for (const p of products) {
            const key = `${p.weight ?? "null"} ${p.weightUnit ?? ""}`.trim();
            weightCounts.set(key, (weightCounts.get(key) ?? 0) + 1);
        }
        console.log("\nWeight distribution:");
        for (const [k, v] of [...weightCounts.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`  ${k}: ${v}`);
        }

        // Unit distribution
        const unitCounts = new Map<string, number>();
        for (const p of products) {
            const key = p.unit ?? "null";
            unitCounts.set(key, (unitCounts.get(key) ?? 0) + 1);
        }
        console.log("\nUnit distribution:");
        for (const [k, v] of [...unitCounts.entries()].sort((a, b) => b[1] - a[1])) {
            console.log(`  ${k}: ${v}`);
        }
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((err) => {
    console.error("Failed:", err.message);
    process.exit(1);
});
