import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_CATEGORIES } from "../lib/default-data";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const hashedPassword = await bcrypt.hash("Demo1234!", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@dompetku.app" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@dompetku.app",
      password: hashedPassword,
    },
  });

  console.log("✅ Created demo user:", user.email);

  // Seed default categories
  const existingCats = await prisma.category.count({ where: { userId: user.id } });
  if (existingCats === 0) {
    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((cat) => ({
        ...cat,
        userId: user.id,
        isDefault: true,
      })),
    });
    console.log("✅ Created default categories");
  }

  // Seed demo accounts
  const existingAccounts = await prisma.account.count({ where: { userId: user.id } });
  if (existingAccounts === 0) {
    await prisma.account.createMany({
      data: [
        { userId: user.id, name: "Dompet Tunai", type: "CASH", initialBalance: 500000, color: "#FFB86B", icon: "wallet" },
        { userId: user.id, name: "BCA", type: "BANK", initialBalance: 5000000, color: "#3478F6", icon: "bca" },
        { userId: user.id, name: "GoPay", type: "EWALLET", initialBalance: 150000, color: "#35C99A", icon: "gopay" },
      ],
    });
    console.log("✅ Created demo accounts");
  }

  console.log("🎉 Seed complete!");
  console.log("\n📋 Demo credentials:");
  console.log("   Email: demo@dompetku.app");
  console.log("   Password: Demo1234!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
