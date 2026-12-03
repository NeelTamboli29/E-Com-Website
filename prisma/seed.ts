import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  {
    name: "Wearables",
    slug: "wearables",
    description: "Smartwatches, fitness trackers, and bands.",
    status: "Active",
  },
  {
    name: "Audio",
    slug: "audio",
    description: "Headphones, ANC earbuds, and portable speakers.",
    status: "Active",
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Chargers, cables, cases, and mounts.",
    status: "Active",
  },
  {
    name: "Smart Home",
    slug: "smart-home",
    description: "Connected lighting, hubs, and sensors.",
    status: "Active",
  },
  {
    name: "Apparel",
    slug: "apparel",
    description: "Technical outerwear and everyday store merch.",
    status: "Active",
  },
];

async function main() {
  const passwordHash = await bcrypt.hash("admin1234", 10);

  await prisma.user.upsert({
    where: { email: "sarah@vortexstore.io" },
    update: {},
    create: {
      name: "Sarah",
      email: "sarah@vortexstore.io",
      passwordHash,
      role: "Store Lead",
    },
  });

  const categoryMap = new Map<string, string>();
  for (const cat of DEFAULT_CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap.set(record.name, record.id);
  }

  const existingProducts = await prisma.product.count();
  if (existingProducts === 0) {
    const wearablesId = categoryMap.get("Wearables");
    const audioId = categoryMap.get("Audio");
    if (wearablesId) {
      await prisma.product.create({
        data: {
          name: "Vortex Watch Series 4",
          price: 299,
          stock: 4,
          status: "Active",
          description: "AMOLED titanium smartwatch with 7-day battery life.",
          categoryId: wearablesId,
        },
      });
    }
    if (audioId) {
      await prisma.product.create({
        data: {
          name: "Pulse ANC Studio Buds",
          price: 149,
          stock: 38,
          status: "Active",
          description: "Spatial wireless earbuds with adaptive noise cancellation.",
          categoryId: audioId,
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
