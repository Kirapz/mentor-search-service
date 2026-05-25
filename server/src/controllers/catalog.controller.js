import prisma from "../lib/prisma.js";

export const getCatalogOptions = async (req, res) => {
  try {
    const [categories, skills] = await Promise.all([
      prisma.category.findMany({
        orderBy: {
          name: "asc",
        },
      }),
      prisma.skill.findMany({
        orderBy: {
          name: "asc",
        },
      }),
    ]);

    return res.json({
      categories,
      skills,
    });
  } catch (error) {
    console.error("Get catalog options error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати категорії та навички.",
    });
  }
};