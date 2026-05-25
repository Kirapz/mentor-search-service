import prisma from "../lib/prisma.js";

export const getMySessions = async (req, res) => {
  try {
    const roleCode = req.user.role.code;

    if (roleCode !== "mentee" && roleCode !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише менті або наставнику.",
      });
    }

    let profileWhere = {};

    if (roleCode === "mentee") {
      const menteeProfile = await prisma.menteeProfile.findUnique({
        where: {
          userId: req.user.id,
        },
      });

      if (!menteeProfile) {
        return res.status(404).json({
          message: "Профіль менті не знайдено.",
        });
      }

      profileWhere = {
        menteeProfileId: menteeProfile.id,
      };
    }

    if (roleCode === "mentor") {
      const mentorProfile = await prisma.mentorProfile.findUnique({
        where: {
          userId: req.user.id,
        },
      });

      if (!mentorProfile) {
        return res.status(404).json({
          message: "Профіль наставника не знайдено.",
        });
      }

      profileWhere = {
        mentorProfileId: mentorProfile.id,
      };
    }

    const sessions = await prisma.session.findMany({
      where: profileWhere,
      include: {
        booking: {
          include: {
            slot: true,
          },
        },
        mentorProfile: {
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
        review: true,
      },
      orderBy: {
        scheduledAt: "desc",
      },
    });

    return res.json({
      sessions,
    });
  } catch (error) {
    console.error("Get my sessions error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати консультації.",
    });
  }
};

export const completeSession = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Завершити консультацію може лише наставник.",
      });
    }

    const sessionId = Number(req.params.id);

    if (!sessionId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор консультації.",
      });
    }

    const mentorProfile = await prisma.mentorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
    });

    if (!mentorProfile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    const session = await prisma.session.findUnique({
      where: {
        id: sessionId,
      },
      include: {
        booking: {
          include: {
            slot: true,
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({
        message: "Консультацію не знайдено.",
      });
    }

    if (session.mentorProfileId !== mentorProfile.id) {
      return res.status(403).json({
        message: "Ви можете завершувати лише власні консультації.",
      });
    }

    if (session.status === "COMPLETED") {
      return res.status(400).json({
        message: "Консультація вже завершена.",
      });
    }

    if (session.status === "CANCELLED") {
      return res.status(400).json({
        message: "Скасовану консультацію не можна завершити.",
      });
    }

    const completedSession = await prisma.session.update({
      where: {
        id: sessionId,
      },
      data: {
        status: "COMPLETED",
      },
      include: {
        booking: {
          include: {
            slot: true,
          },
        },
        mentorProfile: {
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
        review: true,
      },
    });

    return res.json({
      message: "Консультацію позначено як завершену.",
      session: completedSession,
    });
  } catch (error) {
    console.error("Complete session error:", error);

    return res.status(500).json({
      message: "Не вдалося завершити консультацію.",
    });
  }
};