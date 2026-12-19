import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Bases
  const bangalore = await prisma.base.upsert({
    where: { name: "Bangalore Base" },
    update: {},
    create: { name: "Bangalore Base", location: "Bengaluru, Karnataka" },
  });
  const delhi = await prisma.base.upsert({
    where: { name: "Delhi Base" },
    update: {},
    create: { name: "Delhi Base", location: "New Delhi" },
  });

  // Equipment types
  const equipment = [
    { name: "Armored Vehicle", category: "VEHICLE", unit: "nos" },
    { name: "Assault Rifle", category: "WEAPON", unit: "nos" },
    { name: "5.56mm Ammunition", category: "AMMUNITION", unit: "rounds" },
  ];
  for (const e of equipment) {
    await prisma.equipmentType.upsert({ where: { name: e.name }, update: {}, create: e });
  }

  // Users (one per role, plus a Delhi commander to test base isolation)
  const users = [
    { name: "System Admin", email: "admin@mams.com", password: "Admin@123", role: "ADMIN", baseId: null },
    { name: "Col. Sharma", email: "commander.blr@mams.com", password: "Commander@123", role: "BASE_COMMANDER", baseId: bangalore.id },
    { name: "Maj. Verma", email: "logistics.blr@mams.com", password: "Logistics@123", role: "LOGISTICS_OFFICER", baseId: bangalore.id },
    { name: "Col. Singh", email: "commander.del@mams.com", password: "Commander@123", role: "BASE_COMMANDER", baseId: delhi.id },
    { name: "Capt. Nair", email: "logistics.del@mams.com", password: "Logistics@123", role: "LOGISTICS_OFFICER", baseId: delhi.id },
  ];
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, passwordHash, role: u.role, baseId: u.baseId },
    });
  }

  console.log("Seed complete");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());