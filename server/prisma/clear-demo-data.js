import prisma from "../src/lib/prisma.js";

async function main() {
  console.log("Очищення тестових даних...");

  await prisma.$executeRawUnsafe(`
    TRUNCATE TABLE users RESTART IDENTITY CASCADE;
  `);

  console.log("Готово. Користувачі та пов’язані дані очищені.");
}

main()
  .catch((error) => {
    console.error("Помилка очищення:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });