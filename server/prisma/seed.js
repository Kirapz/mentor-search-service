import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const menteeRole = await prisma.role.upsert({
    where: { code: "mentee" },
    update: {},
    create: {
      name: "Менті",
      code: "mentee",
    },
  });

  const mentorRole = await prisma.role.upsert({
    where: { code: "mentor" },
    update: {},
    create: {
      name: "Наставник",
      code: "mentor",
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { code: "admin" },
    update: {},
    create: {
      name: "Адміністратор",
      code: "admin",
    },
  });

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@mentor.local" },
    update: {},
    create: {
      roleId: adminRole.id,
      fullName: "Адміністратор системи",
      email: "admin@mentor.local",
      passwordHash: adminPasswordHash,
      accountStatus: "ACTIVE",
    },
  });

  console.log("Seed completed:");
  console.log(`- role: ${menteeRole.code}`);
  console.log(`- role: ${mentorRole.code}`);
  console.log(`- role: ${adminRole.code}`);
  console.log("- admin user: admin@mentor.local");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });