import prisma from "../lib/prisma.js";

export const createComplaint = async (req, res) => {
  try {
    const { reportedUserId, reason, description, reviewId } = req.body;

    const normalizedReportedUserId = reportedUserId
      ? Number(reportedUserId)
      : null;

    const normalizedReviewId = reviewId ? Number(reviewId) : null;

    if (!reason?.trim()) {
      return res.status(400).json({
        message: "Потрібно вказати причину скарги.",
      });
    }

    if (normalizedReportedUserId) {
      const reportedUser = await prisma.user.findUnique({
        where: {
          id: normalizedReportedUserId,
        },
      });

      if (!reportedUser) {
        return res.status(404).json({
          message: "Користувача, на якого подається скарга, не знайдено.",
        });
      }
    }

    if (normalizedReviewId) {
      const review = await prisma.review.findUnique({
        where: {
          id: normalizedReviewId,
        },
      });

      if (!review) {
        return res.status(404).json({
          message: "Відгук, на який подається скарга, не знайдено.",
        });
      }
    }

    const complaint = await prisma.complaint.create({
      data: {
        authorUserId: req.user.id,
        reportedUserId: normalizedReportedUserId,
        reviewId: normalizedReviewId,
        reason: reason.trim(),
        description: description?.trim() || null,
        status: "OPEN",
      },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        review: true,
      },
    });

    return res.status(201).json({
      message: "Скаргу створено.",
      complaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error);

    return res.status(500).json({
      message: "Не вдалося створити скаргу.",
    });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: {
        authorUserId: req.user.id,
      },
      include: {
        reportedUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        review: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати ваші скарги.",
    });
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    if (req.user.role.code !== "admin") {
      return res.status(403).json({
        message: "Доступ дозволено лише адміністратору.",
      });
    }

    const complaints = await prisma.complaint.findMany({
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        reportedUser: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        review: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      complaints,
    });
  } catch (error) {
    console.error("Get all complaints error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати список скарг.",
    });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    if (req.user.role.code !== "admin") {
      return res.status(403).json({
        message: "Доступ дозволено лише адміністратору.",
      });
    }

    const complaintId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = ["OPEN", "IN_REVIEW", "RESOLVED", "REJECTED"];

    if (!complaintId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор скарги.",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Некоректний статус скарги.",
      });
    }

    const existingComplaint = await prisma.complaint.findUnique({
      where: {
        id: complaintId,
      },
    });

    if (!existingComplaint) {
      return res.status(404).json({
        message: "Скаргу не знайдено.",
      });
    }

    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.update({
        where: {
          id: complaintId,
        },
        data: {
          status,
        },
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          reportedUser: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          review: true,
        },
      });

      await tx.adminAction.create({
        data: {
          adminUserId: req.user.id,
          complaintId,
          targetUserId:
            existingComplaint.reportedUserId ||
            existingComplaint.authorUserId ||
            null,
          actionType: "UPDATE_COMPLAINT_STATUS",
          description: `Статус скарги #${complaintId} змінено на ${status}.`,
        },
      });

      return complaint;
    });

    return res.json({
      message: "Статус скарги оновлено.",
      complaint: updatedComplaint,
    });
  } catch (error) {
    console.error("Update complaint status error:", error);

    return res.status(500).json({
      message: "Не вдалося оновити статус скарги.",
    });
  }
};