import prisma from "../lib/prisma.js";

const checkBookingConnection = async (currentUser, otherUserId) => {
  const roleCode = currentUser.role.code;

  if (roleCode === "mentee") {
    const menteeProfile = await prisma.menteeProfile.findUnique({
      where: {
        userId: currentUser.id,
      },
    });

    if (!menteeProfile) return false;

    const booking = await prisma.booking.findFirst({
      where: {
        menteeProfileId: menteeProfile.id,
        mentorProfile: {
          userId: otherUserId,
        },
      },
    });

    return Boolean(booking);
  }

  if (roleCode === "mentor") {
    const mentorProfile = await prisma.mentorProfile.findUnique({
      where: {
        userId: currentUser.id,
      },
    });

    if (!mentorProfile) return false;

    const booking = await prisma.booking.findFirst({
      where: {
        mentorProfileId: mentorProfile.id,
        menteeProfile: {
          userId: otherUserId,
        },
      },
    });

    return Boolean(booking);
  }

  return false;
};

export const sendMessage = async (req, res) => {
  try {
    const { receiverUserId, text } = req.body;

    const normalizedReceiverUserId = Number(receiverUserId);

    if (!normalizedReceiverUserId) {
      return res.status(400).json({
        message: "Потрібно вказати отримувача повідомлення.",
      });
    }

    if (!text?.trim()) {
      return res.status(400).json({
        message: "Повідомлення не може бути порожнім.",
      });
    }

    if (normalizedReceiverUserId === req.user.id) {
      return res.status(400).json({
        message: "Не можна надіслати повідомлення самому собі.",
      });
    }

    const receiver = await prisma.user.findUnique({
      where: {
        id: normalizedReceiverUserId,
      },
    });

    if (!receiver) {
      return res.status(404).json({
        message: "Отримувача не знайдено.",
      });
    }

    const hasConnection = await checkBookingConnection(
      req.user,
      normalizedReceiverUserId
    );

    if (!hasConnection) {
      return res.status(403).json({
        message:
          "Повідомлення можна надсилати лише користувачам, з якими є бронювання.",
      });
    }

    const message = await prisma.message.create({
      data: {
        senderUserId: req.user.id,
        receiverUserId: normalizedReceiverUserId,
        text: text.trim(),
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        receiver: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Повідомлення надіслано.",
      data: message,
    });
  } catch (error) {
    console.error("Send message error:", error);

    return res.status(500).json({
      message: "Не вдалося надіслати повідомлення.",
    });
  }
};

export const getConversation = async (req, res) => {
  try {
    const otherUserId = Number(req.params.userId);

    if (!otherUserId) {
      return res.status(400).json({
        message: "Некоректний ідентифікатор користувача.",
      });
    }

    const hasConnection = await checkBookingConnection(req.user, otherUserId);

    if (!hasConnection) {
      return res.status(403).json({
        message:
          "Перегляд повідомлень доступний лише для користувачів, з якими є бронювання.",
      });
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            senderUserId: req.user.id,
            receiverUserId: otherUserId,
          },
          {
            senderUserId: otherUserId,
            receiverUserId: req.user.id,
          },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        receiver: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        sentAt: "asc",
      },
    });

    await prisma.message.updateMany({
      where: {
        senderUserId: otherUserId,
        receiverUserId: req.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return res.json({
      messages,
    });
  } catch (error) {
    console.error("Get conversation error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати повідомлення.",
    });
  }
};

export const getMessageContacts = async (req, res) => {
  try {
    const roleCode = req.user.role.code;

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

      const bookings = await prisma.booking.findMany({
        where: {
          menteeProfileId: menteeProfile.id,
        },
        include: {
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
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      const contactsMap = new Map();

      bookings.forEach((booking) => {
        const user = booking.mentorProfile?.user;
        if (user) contactsMap.set(user.id, user);
      });

      return res.json({
        contacts: Array.from(contactsMap.values()),
      });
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

      const bookings = await prisma.booking.findMany({
        where: {
          mentorProfileId: mentorProfile.id,
        },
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
      });

      const contactsMap = new Map();

      bookings.forEach((booking) => {
        const user = booking.menteeProfile?.user;
        if (user) contactsMap.set(user.id, user);
      });

      return res.json({
        contacts: Array.from(contactsMap.values()),
      });
    }

    return res.status(403).json({
      message: "Повідомлення доступні лише менті або наставнику.",
    });
  } catch (error) {
    console.error("Get message contacts error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати контакти для повідомлень.",
    });
  }
};