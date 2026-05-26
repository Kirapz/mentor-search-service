import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

const createToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role.code,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

const sanitizeUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

export const register = async (req, res) => {
  try {
    console.log("REGISTER BODY:", req.body);

    const {
      fullName,
      email,
      password,
      phone,
      roleCode,
      role,
    } = req.body;

    const selectedRoleCode = roleCode || role || "mentee";

    if (!fullName?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "Ім’я, email і пароль є обов’язковими.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Пароль має містити щонайменше 6 символів.",
      });
    }

    if (selectedRoleCode !== "mentee" && selectedRoleCode !== "mentor") {
      return res.status(400).json({
        message: "Некоректна роль користувача.",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Користувач із таким email вже існує.",
      });
    }

    const userRole = await prisma.role.findUnique({
      where: {
        code: selectedRoleCode,
      },
    });

    if (!userRole) {
      return res.status(400).json({
        message: "Роль не знайдено. Запустіть seed.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          passwordHash,
          phone: phone?.trim() || null,
          roleId: userRole.id,
        },
        include: {
          role: true,
        },
      });

      if (selectedRoleCode === "mentor") {
        await tx.mentorProfile.create({
          data: {
            userId: createdUser.id,
            verificationStatus: "PENDING",
          },
        });
      }

      if (selectedRoleCode === "mentee") {
        await tx.menteeProfile.create({
          data: {
            userId: createdUser.id,
          },
        });
      }

      return tx.user.findUnique({
        where: {
          id: createdUser.id,
        },
        include: {
          role: true,
          mentorProfile: true,
          menteeProfile: true,
        },
      });
    });

    const token = createToken(user);

    return res.status(201).json({
      message: "Реєстрація успішна.",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      message: "Не вдалося зареєструвати користувача.",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email і пароль є обов’язковими.",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
      include: {
        role: true,
        mentorProfile: true,
        menteeProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Невірний email або пароль.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Невірний email або пароль.",
      });
    }

    if (user.accountStatus !== "ACTIVE") {
      return res.status(403).json({
        message: "Обліковий запис заблокований або видалений.",
      });
    }

    const token = createToken(user);

    return res.json({
      message: "Вхід успішний.",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Не вдалося увійти в систему.",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    return res.json({
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      message: "Не вдалося отримати дані користувача.",
    });
  }
};