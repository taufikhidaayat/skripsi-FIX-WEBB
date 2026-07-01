import { PrismaClient } from "@prisma/client";

async function main() {
    const p = new PrismaClient();
    try {
        const settings = await p.storeSettings.findFirst();
        console.log("Store Settings:");
        console.log(JSON.stringify(settings, null, 2));
    } finally {
        await p.$disconnect();
    }
}

main().catch((e) => { console.error(e); process.exit(1); });
