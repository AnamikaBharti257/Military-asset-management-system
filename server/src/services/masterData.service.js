import prisma from "../config/prisma.js";


// Non-admins only see their own base
export const listBases = () =>
  prisma.base.findMany({ orderBy: { name: "asc" } });

export const listEquipmentTypes = () =>
  prisma.equipmentType.findMany({ orderBy: { name: "asc" } });