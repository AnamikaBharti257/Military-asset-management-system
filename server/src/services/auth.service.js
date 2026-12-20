import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { logAction } from "./auditLog.service.js";

export const login = async ({ email, password }, ipAddress) => {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { base: { select: { id: true, name: true } } },
  });

  const valid = user && user.isActive && (await bcrypt.compare(password, user.passwordHash));

  if (!valid) {
    await logAction(prisma, {
      userId: user?.id ?? null,
      action: "LOGIN_FAILED",
      entity: "User",
      details: { email },
      ipAddress,
    });
    // Same message for wrong email and wrong password, on purpose
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role, baseId: user.baseId },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  await logAction(prisma, {
    userId: user.id,
    action: "LOGIN",
    entity: "User",
    entityId: user.id,
    ipAddress,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      baseId: user.baseId,
      baseName: user.base?.name ?? null,
    },
  };
};

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { base: { select: { id: true, name: true } } },
  });
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    baseId: user.baseId,
    baseName: user.base?.name ?? null,
  };
};