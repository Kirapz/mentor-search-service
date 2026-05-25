import prisma from "../lib/prisma.js";

export const createReview = async (req, res) => {
  try {
    if (req.user.role.code !== "mentee") {
      return res.status(403).json({
        message: "Відгук може залишити лише менті.",
      });
    }

    const { sessionId, rating, comment } = req.body;

    const normalizedSessionId = Number(sessionId);
    const normalizedRating = Number(rating);

    if (!normalizedSessionId) {
      return res.status(400).json({
        message: "Потрібно вказати консультацію.",
      });
    }

    if (!normalizedRating || normalizedRating < 1 || normalizedRating > 5) {
      return res.status(400).json({
        message: "Оцінка має бути від 1 до 5.",
      });
    }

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

    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: {
          id: normalizedSessionId,
        },
        include: {
          review: true,
        },
      });

      if (!session) {
        throw new Error("SESSION_NOT_FOUND");
      }

      if (session.menteeProfileId !== menteeProfile.id) {
        throw new Error("SESSION_FORBIDDEN");
      }

      if (session.status !== "COMPLETED") {
        throw new Error("SESSION_NOT_COMPLETED");
      }

      if (session.review) {
        throw new Error("REVIEW_EXISTS");
      }

      const review = await tx.review.create({
        data: {
          sessionId: session.id,
          menteeProfileId: menteeProfile.id,
          mentorProfileId: session.mentorProfileId,
          rating: normalizedRating,
          comment: comment?.trim() || null,
        },
        include: {
          session: true,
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
          mentorProfile: true,
        },
      });

      const reviews = await tx.review.findMany({
        where: {
          mentorProfileId: session.mentorProfileId,
        },
        select: {
          rating: true,
        },
      });

      const averageRating =
        reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;

      await tx.mentorProfile.update({
        where: {
          id: session.mentorProfileId,
        },
        data: {
          averageRating,
        },
      });

      return {
        review,
        averageRating,
      };
    });

    return res.status(201).json({
      message: "Відгук збережено.",
      review: result.review,
      averageRating: result.averageRating,
    });
  } catch (error) {
    console.error("Create review error:", error);

    const messages = {
      SESSION_NOT_FOUND: "Консультацію не знайдено.",
      SESSION_FORBIDDEN: "Ви можете залишати відгуки лише до власних консультацій.",
      SESSION_NOT_COMPLETED:
        "Відгук можна залишити лише після завершення консультації.",
      REVIEW_EXISTS: "Відгук для цієї консультації вже залишено.",
    };

    if (messages[error.message]) {
      return res.status(400).json({
        message: messages[error.message],
      });
    }

    return res.status(500).json({
      message: "Не вдалося створити відгук.",
    });
  }
};