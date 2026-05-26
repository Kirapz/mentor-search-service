import bcrypt from "bcryptjs";
import prisma from "../src/lib/prisma.js";

async function main() {
  const email = "admin@mentor.local";
  const password = "Admin123!";
  const fullName = "Адміністратор системи";

  const adminRole = await prisma.role.upsert({
    where: {
      code: "admin",
    },
    update: {},
    create: {
      name: "Адміністратор",
      code: "admin",
    },
  });

  const existingAdmin = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 10);

    const updatedAdmin = await prisma.user.update({
      where: {
        email,
      },
      data: {
        fullName,
        passwordHash,
        roleId: adminRole.id,
        accountStatus: "ACTIVE",
      },
      include: {
        role: true,
      },
    });

    console.log("Адміна оновлено:");
    console.log({
      id: updatedAdmin.id,
      email: updatedAdmin.email,
      role: updatedAdmin.role.code,
    });

    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      roleId: adminRole.id,
      accountStatus: "ACTIVE",
    },
    include: {
      role: true,
    },
  });

  console.log("Адміна створено:");
  console.log({
    id: admin.id,
    email: admin.email,
    role: admin.role.code,
  });
}

main()
  .catch((error) => {
    console.error("Помилка створення адміна:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });