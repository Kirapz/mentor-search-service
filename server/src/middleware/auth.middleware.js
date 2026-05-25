import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Токен авторизації відсутній.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      include: {
        role: true,
        mentorProfile: true,
        menteeProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Користувача не знайдено.",
      });
    }

    if (user.accountStatus !== "ACTIVE") {
      return res.status(403).json({
        message: "Обліковий запис заблокований або видалений.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    return res.status(401).json({
      message: "Недійсний або прострочений токен.",
    });
  }
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    const roleCode = req.user?.role?.code;

    if (!roleCode || !allowedRoles.includes(roleCode)) {
      return res.status(403).json({
        message: "Недостатньо прав доступу.",
      });
    }

    next();
  };
};