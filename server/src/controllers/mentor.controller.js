import prisma from "../lib/prisma.js";
const formatMentorProfile = (profile) => {
  if (!profile) return null;

  return {
    ...profile,
    categories: profile.categories?.map((item) => item.category.name) || [],
    skills: profile.skills?.map((item) => item.skill.name) || [],
  };
};

export const getApprovedMentors = async (req, res) => {
  try {
    const mentors = await prisma.mentorProfile.findMany({
      where: {
        verificationStatus: "APPROVED",
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        availabilitySlots: {
          where: {
            status: "AVAILABLE",
          },
          orderBy: {
            startTime: "asc",
          },
        },
        reviews: {
          include: {
            menteeProfile: {
              include: {
                user: {
                  select: {
                    id: true,
                    fullName: true,
                    email: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      mentors: mentors.map(formatMentorProfile),
    });
  } catch (error) {
    console.error("Get approved mentors error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати список наставників.",
    });
  }
};

export const getMentorById = async (req, res) => {
  try {
    const mentorProfileId = Number(req.params.id);

    if (!mentorProfileId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор наставника.",
      });
    }

    const mentor = await prisma.mentorProfile.findFirst({
      where: {
        id: mentorProfileId,
        verificationStatus: "APPROVED",
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
        availabilitySlots: {
          where: {
            status: "AVAILABLE",
          },
          orderBy: {
            startTime: "asc",
          },
        },
        reviews: {
          include: {
            menteeProfile: {
              include: {
                user: {
                  select: {
                    id: true,
                    fullName: true,
                    email: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!mentor) {
      return res.status(404).json({
        message: "Наставника не знайдено або профіль ще не схвалено.",
      });
    }

    return res.json({
      mentor: formatMentorProfile(mentor),
    });
  } catch (error) {
    console.error("Get mentor by id error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати профіль наставника.",
    });
  }
};

export const getMyMentorProfile = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише наставнику.",
      });
    }

    const profile = await prisma.mentorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
        skills: {
          include: {
            skill: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    return res.json({
      profile: formatMentorProfile(profile),
    });
  } catch (error) {
    console.error("Get my mentor profile error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати профіль наставника.",
    });
  }
};

export const updateMyMentorProfile = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише наставнику.",
      });
    }

    const {
      description,
      experience,
      education,
      hourlyRate,
      phone,
      categoryIds = [],
      skillIds = [],
    } = req.body;

    console.log("UPDATE MENTOR BODY:", req.body);
    console.log("PHONE FROM BODY:", phone);

    const profile = await prisma.mentorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
    });

    if (!profile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    const normalizedCategoryIds = Array.isArray(categoryIds)
      ? categoryIds.map(Number).filter(Boolean)
      : [];

    const normalizedSkillIds = Array.isArray(skillIds)
      ? skillIds.map(Number).filter(Boolean)
      : [];

    const updatedProfile = await prisma.$transaction(async (tx) => {
      await tx.mentorCategory.deleteMany({
        where: {
          mentorProfileId: profile.id,
        },
      });

      await tx.mentorSkill.deleteMany({
        where: {
          mentorProfileId: profile.id,
        },
      });

      if (normalizedCategoryIds.length > 0) {
        await tx.mentorCategory.createMany({
          data: normalizedCategoryIds.map((categoryId) => ({
            mentorProfileId: profile.id,
            categoryId,
          })),
          skipDuplicates: true,
        });
      }

      if (normalizedSkillIds.length > 0) {
        await tx.mentorSkill.createMany({
          data: normalizedSkillIds.map((skillId) => ({
            mentorProfileId: profile.id,
            skillId,
          })),
          skipDuplicates: true,
        });
      }

      await tx.user.update({
         where: {
          id: req.user.id,
         },
         data: {
          phone: phone?.trim() || null,
         },
    });

      return tx.mentorProfile.update({
        where: {
          id: profile.id,
        },
        data: {
          description: description?.trim() || null,
          experience: experience?.trim() || null,
          education: education?.trim() || null,
          hourlyRate:
            hourlyRate === "" || hourlyRate === null || hourlyRate === undefined
              ? null
              : Number(hourlyRate),
        },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          categories: {
            include: {
              category: true,
            },
          },
          skills: {
            include: {
              skill: true,
            },
          },
        },
      });
    });

    return res.json({
      message: "Профіль наставника оновлено.",
      profile: formatMentorProfile(updatedProfile),
    });
  } catch (error) {
    console.error("Update my mentor profile error:", error);

    return res.status(500).json({
      message: "Не вдалося оновити профіль наставника.",
    });
  }
};