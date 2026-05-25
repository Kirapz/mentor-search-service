import prisma from "../lib/prisma.js";

export const createBooking = async (req, res) => {
  try {
    if (req.user.role.code !== "mentee") {
      return res.status(403).json({
        message: "Бронювання може створювати лише менті.",
      });
    }

    const { slotId, topic } = req.body;
    const normalizedSlotId = Number(slotId);

    if (!normalizedSlotId) {
      return res.status(400).json({
        message: "Потрібно вказати слот для бронювання.",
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
      const slot = await tx.availabilitySlot.findUnique({
        where: {
          id: normalizedSlotId,
        },
        include: {
          mentorProfile: true,
          booking: true,
        },
      });

      if (!slot) {
        throw new Error("SLOT_NOT_FOUND");
      }

      if (slot.status !== "AVAILABLE") {
        throw new Error("SLOT_NOT_AVAILABLE");
      }

      if (slot.mentorProfile.userId === req.user.id) {
        throw new Error("SELF_BOOKING");
      }

      const existingBooking = await tx.booking.findFirst({
        where: {
          slotId: slot.id,
        },
      });

      if (
        existingBooking &&
        (existingBooking.status === "PENDING" ||
          existingBooking.status === "CONFIRMED")
      ) {
        throw new Error("BOOKING_ALREADY_ACTIVE");
      }

      let booking;

      if (
        existingBooking &&
        (existingBooking.status === "REJECTED" ||
          existingBooking.status === "CANCELLED")
      ) {
        booking = await tx.booking.update({
          where: {
            id: existingBooking.id,
          },
          data: {
            menteeProfileId: menteeProfile.id,
            mentorProfileId: slot.mentorProfileId,
            topic: topic?.trim() || null,
            status: "PENDING",
          },
          include: {
            slot: true,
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
          },
        });
      } else {
        booking = await tx.booking.create({
          data: {
            slotId: slot.id,
            menteeProfileId: menteeProfile.id,
            mentorProfileId: slot.mentorProfileId,
            topic: topic?.trim() || null,
            status: "PENDING",
          },
          include: {
            slot: true,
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
          },
        });
      }

      await tx.availabilitySlot.update({
        where: {
          id: slot.id,
        },
        data: {
          status: "BOOKED",
        },
      });

      return booking;
    });

    return res.status(201).json({
      message: "Заявку на бронювання створено.",
      booking: result,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    const messages = {
      SLOT_NOT_FOUND: "Слот не знайдено.",
      SLOT_NOT_AVAILABLE: "Цей слот уже недоступний.",
      SELF_BOOKING: "Не можна забронювати консультацію у самого себе.",
      BOOKING_ALREADY_ACTIVE: "Цей слот уже має активне бронювання.",
    };

    if (messages[error.message]) {
      return res.status(400).json({
        message: messages[error.message],
      });
    }

    return res.status(500).json({
      message: "Не вдалося створити бронювання.",
    });
  }
};

export const getMyBookingsAsMentee = async (req, res) => {
  try {
    if (req.user.role.code !== "mentee") {
      return res.status(403).json({
        message: "Доступ дозволено лише менті.",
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

    const bookings = await prisma.booking.findMany({
      where: {
        menteeProfileId: menteeProfile.id,
      },
      include: {
        slot: true,
        session: {
          include: {
            review: true,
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
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      bookings,
    });
  } catch (error) {
    console.error("Get my bookings as mentee error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати бронювання.",
    });
  }
};

export const getMyBookingsAsMentor = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Доступ дозволено лише наставнику.",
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

    const bookings = await prisma.booking.findMany({
      where: {
        mentorProfileId: mentorProfile.id,
      },
      include: {
        slot: true,
        session: {
          include: {
            review: true,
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
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      bookings,
    });
  } catch (error) {
    console.error("Get my bookings as mentor error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати заявки наставника.",
    });
  }
};

export const confirmBooking = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Підтвердити бронювання може лише наставник.",
      });
    }

    const bookingId = Number(req.params.id);

    if (!bookingId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор бронювання.",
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

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: {
          id: bookingId,
        },
        include: {
          slot: true,
          session: true,
        },
      });

      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      if (booking.mentorProfileId !== mentorProfile.id) {
        throw new Error("BOOKING_FORBIDDEN");
      }

      if (booking.status !== "PENDING") {
        throw new Error("BOOKING_NOT_PENDING");
      }

      const updatedBooking = await tx.booking.update({
        where: {
          id: bookingId,
        },
        data: {
          status: "CONFIRMED",
        },
        include: {
          slot: true,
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
          session: true,
        },
      });

      let session = booking.session;

      if (!session) {
        session = await tx.session.create({
          data: {
            bookingId: booking.id,
            mentorProfileId: booking.mentorProfileId,
            menteeProfileId: booking.menteeProfileId,
            scheduledAt: booking.slot.startTime,
            format: "online",
            status: "SCHEDULED",
          },
        });
      } else if (session.status === "CANCELLED") {
        session = await tx.session.update({
          where: {
            id: session.id,
          },
          data: {
            status: "SCHEDULED",
            scheduledAt: booking.slot.startTime,
          },
        });
      }

      return {
        ...updatedBooking,
        session,
      };
    });

    return res.json({
      message: "Бронювання підтверджено.",
      booking: result,
    });
  } catch (error) {
    console.error("Confirm booking error:", error);

    const messages = {
      BOOKING_NOT_FOUND: "Бронювання не знайдено.",
      BOOKING_FORBIDDEN: "Ви можете підтверджувати лише власні бронювання.",
      BOOKING_NOT_PENDING: "Підтвердити можна лише заявку зі статусом очікування.",
    };

    if (messages[error.message]) {
      return res.status(400).json({
        message: messages[error.message],
      });
    }

    return res.status(500).json({
      message: "Не вдалося підтвердити бронювання.",
    });
  }
};

export const rejectBooking = async (req, res) => {
  try {
    if (req.user.role.code !== "mentor") {
      return res.status(403).json({
        message: "Відхилити бронювання може лише наставник.",
      });
    }

    const bookingId = Number(req.params.id);

    if (!bookingId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор бронювання.",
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

    const rejectedBooking = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: {
          id: bookingId,
        },
        include: {
          slot: true,
          session: true,
        },
      });

      if (!booking) {
        throw new Error("BOOKING_NOT_FOUND");
      }

      if (booking.mentorProfileId !== mentorProfile.id) {
        throw new Error("BOOKING_FORBIDDEN");
      }

      if (booking.status !== "PENDING") {
        throw new Error("BOOKING_NOT_PENDING");
      }

      const updatedBooking = await tx.booking.update({
        where: {
          id: bookingId,
        },
        data: {
          status: "REJECTED",
        },
        include: {
          slot: true,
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
        },
      });

      await tx.availabilitySlot.update({
        where: {
          id: booking.slotId,
        },
        data: {
          status: "AVAILABLE",
        },
      });

      if (booking.session && booking.session.status !== "COMPLETED") {
        await tx.session.update({
          where: {
            id: booking.session.id,
          },
          data: {
            status: "CANCELLED",
          },
        });
      }

      return updatedBooking;
    });

    return res.json({
      message: "Бронювання відхилено.",
      booking: rejectedBooking,
    });
  } catch (error) {
    console.error("Reject booking error:", error);

    const messages = {
      BOOKING_NOT_FOUND: "Бронювання не знайдено.",
      BOOKING_FORBIDDEN: "Ви можете відхиляти лише власні бронювання.",
      BOOKING_NOT_PENDING: "Відхилити можна лише заявку зі статусом очікування.",
    };

    if (messages[error.message]) {
      return res.status(400).json({
        message: messages[error.message],
      });
    }

    return res.status(500).json({
      message: "Не вдалося відхилити бронювання.",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const roleCode = req.user.role.code;

    if (!bookingId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор бронювання.",
      });
    }

    if (roleCode !== "mentee" && roleCode !== "mentor") {
      return res.status(403).json({
        message: "Скасувати бронювання може лише менті або наставник.",
      });
    }

    const booking = await prisma.booking.findUnique({
      where: {
        id: bookingId,
      },
      include: {
        slot: true,
        session: true,
        menteeProfile: true,
        mentorProfile: true,
      },
    });

    if (!booking) {
      return res.status(404).json({
        message: "Бронювання не знайдено.",
      });
    }

    if (booking.status === "CANCELLED") {
      return res.status(400).json({
        message: "Бронювання вже скасовано.",
      });
    }

    if (booking.status === "REJECTED") {
      return res.status(400).json({
        message: "Відхилене бронювання не потрібно скасовувати.",
      });
    }

    if (booking.session?.status === "COMPLETED") {
      return res.status(400).json({
        message: "Проведену консультацію вже не можна скасувати.",
      });
    }

    if (roleCode === "mentee") {
      const menteeProfile = await prisma.menteeProfile.findUnique({
        where: {
          userId: req.user.id,
        },
      });

      if (!menteeProfile || booking.menteeProfileId !== menteeProfile.id) {
        return res.status(403).json({
          message: "Ви можете скасовувати лише власні бронювання.",
        });
      }
    }

    if (roleCode === "mentor") {
      const mentorProfile = await prisma.mentorProfile.findUnique({
        where: {
          userId: req.user.id,
        },
      });

      if (!mentorProfile || booking.mentorProfileId !== mentorProfile.id) {
        return res.status(403).json({
          message: "Ви можете скасовувати лише власні консультації.",
        });
      }
    }

    const cancelledBooking = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({
        where: {
          id: bookingId,
        },
        data: {
          status: "CANCELLED",
        },
        include: {
          slot: true,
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
          session: true,
        },
      });

      await tx.availabilitySlot.update({
        where: {
          id: booking.slotId,
        },
        data: {
          status: "AVAILABLE",
        },
      });

      if (booking.session) {
        await tx.session.update({
          where: {
            id: booking.session.id,
          },
          data: {
            status: "CANCELLED",
          },
        });
      }

      return updatedBooking;
    });

    return res.json({
      message: "Бронювання скасовано.",
      booking: cancelledBooking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Не вдалося скасувати бронювання.",
    });
  }
};