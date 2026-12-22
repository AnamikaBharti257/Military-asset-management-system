import prisma from "../config/prisma.js";


export const listBases = () =>
  prisma.base.findMany({ orderBy: { name: "asc" } });

export const listEquipmentTypes = () =>
  prisma.equipmentType.findMany({ orderBy: { name: "asc" } });