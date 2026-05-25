import prisma from "../lib/prisma.js";

export const getMyAvailabilitySlots = async (req, res) => {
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
    });

    if (!profile) {
      return res.status(404).json({
        message: "Профіль наставника не знайдено.",
      });
    }

    const slots = await prisma.availabilitySlot.findMany({
      where: {
        mentorProfileId: profile.id,
      },
      include: {
        booking: true,
      },
      orderBy: {
        startTime: "asc",
      },
    });

    return res.json({
      slots,
    });
  } catch (error) {
    console.error("Get my availability slots error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати слоти доступності.",
    });
  }
};

export const createMyAvailabilitySlot = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише наставнику.",
      });
    }

    const { startTime, endTime } = req.body;

    if (!startTime || !endTime) {
      return res.status(400).json({
        message: "Потрібно вказати початок і кінець слота.",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Некоректна дата або час.",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        message: "Час завершення має бути пізніше часу початку.",
      });
    }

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

    if (profile.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Створення слотів доступне лише після схвалення профілю адміністратором.",
      });
    }

    const overlappingSlot = await prisma.availabilitySlot.findFirst({
      where: {
        mentorProfileId: profile.id,
        OR: [
          {
            startTime: {
              lt: end,
            },
            endTime: {
              gt: start,
            },
          },
        ],
      },
    });

    if (overlappingSlot) {
      return res.status(409).json({
        message: "У цей час уже існує інший слот.",
      });
    }

    const slot = await prisma.availabilitySlot.create({
      data: {
        mentorProfileId: profile.id,
        startTime: start,
        endTime: end,
        status: "AVAILABLE",
      },
    });

    return res.status(201).json({
      message: "Слот доступності створено.",
      slot,
    });
  } catch (error) {
    console.error("Create availability slot error:", error);

    return res.status(500).json({
      message: "Не вдалося створити слот доступності.",
    });
  }
};

export const deleteMyAvailabilitySlot = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише наставнику.",
      });
    }

    const slotId = Number(req.params.id);

    if (!slotId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор слота.",
      });
    }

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

    if (profile.verificationStatus !== "APPROVED") {
      return res.status(403).json({
        message:
          "Керування слотами доступне лише після схвалення профілю адміністратором.",
      });
    }

    const slot = await prisma.availabilitySlot.findUnique({
      where: {
        id: slotId,
      },
      include: {
        booking: true,
      },
    });

    if (!slot || slot.mentorProfileId !== profile.id) {
      return res.status(404).json({
        message: "Слот не знайдено.",
      });
    }

    if (slot.booking && slot.booking.status !== "CANCELLED") {
      return res.status(400).json({
        message: "Не можна видалити слот, який має активне бронювання.",
      });
    }

    await prisma.availabilitySlot.delete({
      where: {
        id: slotId,
      },
    });

    return res.json({
      message: "Слот видалено.",
    });
  } catch (error) {
    console.error("Delete availability slot error:", error);

    return res.status(500).json({
      message: "Не вдалося видалити слот.",
    });
  }
};