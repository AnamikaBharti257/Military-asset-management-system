import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401);
  }

  let payload;
  try {
    payload = jwt.verify(header.split(" ")[1], env.jwtSecret);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  // Re-check the user in the database so deactivated users
  // or changed roles take effect immediately.
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, name: true, email: true, role: true, baseId: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError("Account not found or deactivated", 401);
  }

  req.user = user; // { id, name, email, role, baseId }
  next();
});