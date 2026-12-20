import prisma from "../config/prisma.js";
import { ROLES } from "../constants/roles.js";

// Non-admins only see their own base
export const listBases = (user) =>
  prisma.base.findMany({
    where: user.role === ROLES.ADMIN ? {} : { id: user.baseId },
    orderBy: { name: "asc" },
  });

export const listEquipmentTypes = () =>
  prisma.equipmentType.findMany({ orderBy: { name: "asc" } });