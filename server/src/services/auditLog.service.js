import prisma from "../config/prisma.js";


export const logAction = async (
  db,
  { userId = null, action, entity = null, entityId = null, details = null, ipAddress = null }
) => {
  return (db || prisma).auditLog.create({
    data: { userId, action, entity, entityId, details, ipAddress },
  });
};