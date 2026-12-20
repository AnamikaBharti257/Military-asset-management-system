import prisma from "../config/prisma.js";

// `db` can be the normal prisma client OR a transaction client (tx),
// so the log is saved in the same transaction as the data change.
export const logAction = async (
  db,
  { userId = null, action, entity = null, entityId = null, details = null, ipAddress = null }
) => {
  return (db || prisma).auditLog.create({
    data: { userId, action, entity, entityId, details, ipAddress },
  });
};