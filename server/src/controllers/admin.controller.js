import prisma from "../lib/prisma.js";

export const getPendingMentorProfiles = async (req, res) => {
  try {
    const profiles = await prisma.mentorProfile.findMany({
      where: {
        verificationStatus: "PENDING",
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            createdAt: true,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedProfiles = profiles.map((profile) => ({
      ...profile,
      categories: profile.categories.map((item) => item.category.name),
      skills: profile.skills.map((item) => item.skill.name),
    }));

    return res.json({
      profiles: formattedProfiles,
    });
  } catch (error) {
    console.error("Get pending mentor profiles error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати профілі наставників.",
    });
  }
};

export const approveMentorProfile = async (req, res) => {
  try {
    const mentorProfileId = Number(req.params.id);

    if (!mentorProfileId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор профілю наставника.",
      });
    }

    const existingProfile = await prisma.mentorProfile.findUnique({
      where: {
        id: mentorProfileId,
      },
      include: {
        user: true,
      },
    });

    if (!existingProfile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    const updatedProfile = await prisma.$transaction(async (tx) => {
      const profile = await tx.mentorProfile.update({
        where: {
          id: mentorProfileId,
        },
        data: {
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
        },
      });

      await tx.adminAction.create({
        data: {
          adminUserId: req.user.id,
          targetUserId: existingProfile.userId,
          mentorProfileId: existingProfile.id,
          actionType: "APPROVE_MENTOR_PROFILE",
          description: `Профіль наставника ${existingProfile.user.fullName} схвалено.`,
        },
      });

      return profile;
    });

    return res.json({
      message: "Профіль наставника схвалено.",
      profile: {
        ...updatedProfile,
        categories: updatedProfile.categories.map((item) => item.category.name),
        skills: updatedProfile.skills.map((item) => item.skill.name),
      },
    });
  } catch (error) {
    console.error("Approve mentor profile error:", error);

    return res.status(500).json({
      message: "Не вдалося схвалити профіль наставника.",
    });
  }
};

export const rejectMentorProfile = async (req, res) => {
  try {
    const mentorProfileId = Number(req.params.id);

    if (!mentorProfileId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор профілю наставника.",
      });
    }

    const existingProfile = await prisma.mentorProfile.findUnique({
      where: {
        id: mentorProfileId,
      },
      include: {
        user: true,
      },
    });

    if (!existingProfile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    const updatedProfile = await prisma.$transaction(async (tx) => {
      const profile = await tx.mentorProfile.update({
        where: {
          id: mentorProfileId,
        },
        data: {
          verificationStatus: "REJECTED",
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

      await tx.adminAction.create({
        data: {
          adminUserId: req.user.id,
          targetUserId: existingProfile.userId,
          mentorProfileId: existingProfile.id,
          actionType: "REJECT_MENTOR_PROFILE",
          description: `Профіль наставника ${existingProfile.user.fullName} відхилено.`,
        },
      });

      return profile;
    });

    return res.json({
      message: "Профіль наставника відхилено.",
      profile: {
        ...updatedProfile,
        categories: updatedProfile.categories.map((item) => item.category.name),
        skills: updatedProfile.skills.map((item) => item.skill.name),
      },
    });
  } catch (error) {
    console.error("Reject mentor profile error:", error);

    return res.status(500).json({
      message: "Не вдалося відхилити профіль наставника.",
    });
  }
};