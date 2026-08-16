import "dotenv/config";
import { db } from "./index";
import { users, materials } from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const defaultMaterials = [
  { name: "Mild Steel", density: 7.85, pricePerKg: 78, machiningRate: 55, setupCost: 500, finishingCost: 200, wastagePercent: 5, custom: false },
  { name: "Stainless Steel", density: 8.0, pricePerKg: 320, machiningRate: 95, setupCost: 600, finishingCost: 250, wastagePercent: 6, custom: false },
  { name: "Aluminium", density: 2.7, pricePerKg: 260, machiningRate: 70, setupCost: 500, finishingCost: 180, wastagePercent: 5, custom: false },
  { name: "Brass", density: 8.5, pricePerKg: 520, machiningRate: 85, setupCost: 550, finishingCost: 200, wastagePercent: 5, custom: false },
  { name: "Copper", density: 8.96, pricePerKg: 780, machiningRate: 90, setupCost: 550, finishingCost: 200, wastagePercent: 5, custom: false },
  { name: "Cast Iron", density: 7.2, pricePerKg: 95, machiningRate: 50, setupCost: 500, finishingCost: 180, wastagePercent: 6, custom: false },
  { name: "Tool Steel", density: 7.7, pricePerKg: 460, machiningRate: 110, setupCost: 700, finishingCost: 260, wastagePercent: 7, custom: false },
  { name: "Titanium", density: 4.51, pricePerKg: 2800, machiningRate: 180, setupCost: 900, finishingCost: 350, wastagePercent: 8, custom: false },
];

async function seed() {
  // Materials
  const existing = await db.select().from(materials);
  if (existing.length === 0) {
    await db.insert(materials).values(defaultMaterials);
    console.log(`Seeded ${defaultMaterials.length} materials`);
  } else {
    console.log("Materials already present, skipping.");
  }

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@mechmaster.in";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existingAdmin = await db
    .select()
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await db.insert(users).values({
      name: "Mech Master Admin",
      email: adminEmail,
      mobile: "8108307506",
      passwordHash: hash,
      role: "admin",
    });
    console.log(`Created admin user: ${adminEmail} / ${adminPassword}`);
  } else {
    console.log("Admin user already exists, skipping.");
  }

  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
