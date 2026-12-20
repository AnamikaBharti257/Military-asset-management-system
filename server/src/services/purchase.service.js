import prisma from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { ROLES } from "../constants/roles.js";
import { resolveBaseId } from "../utils/baseScope.js";
import { buildDateFilter } from "../utils/dateRange.js";
import { logAction } from "./auditLog.service.js";

export const listPurchases = async (user, { from, to, baseId, equipmentTypeId }) => {
  const scopedBaseId = resolveBaseId(user, baseId);
  const dateFilter = buildDateFilter(from, to);

  return prisma.purchase.findMany({
    where: {
      ...(scopedBaseId && { baseId: scopedBaseId }),
      ...(equipmentTypeId && { equipmentTypeId: Number(equipmentTypeId) }),
      ...(dateFilter && { purchaseDate: dateFilter }),
    },
    orderBy: { purchaseDate: "desc" },
    include: {
      base: { select: { id: true, name: true } },
      equipmentType: { select: { id: true, name: true, unit: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });
};

export const createPurchase = async (data, user, ip) => {
  // Admin chooses the base; everyone else is forced to their own
  const baseId = user.role === ROLES.ADMIN ? data.baseId : resolveBaseId(user);
  if (!baseId) throw new AppError("baseId is required", 400);

  return prisma.$transaction(async (tx) => {
    const base = await tx.base.findUnique({ where: { id: baseId } });
    if (!base) throw new AppError("Base not found", 404);

    const equipment = await tx.equipmentType.findUnique({ where: { id: data.equipmentTypeId } });
    if (!equipment) throw new AppError("Equipment type not found", 404);

    // 1. The purchase record
    const purchase = await tx.purchase.create({
      data: {
        baseId,
        equipmentTypeId: data.equipmentTypeId,
        quantity: data.quantity,
        purchaseDate: data.purchaseDate,
        notes: data.notes,
        createdById: user.id,
      },
    });

    // 2. The ledger entry (+quantity adds stock)
    await tx.assetTransaction.create({
      data: {
        baseId,
        equipmentTypeId: data.equipmentTypeId,
        type: "PURCHASE",
        quantity: data.quantity,
        transactionDate: data.purchaseDate,
        referenceType: "PURCHASE",
        referenceId: purchase.id,
      },
    });

    // 3. The audit log
    await logAction(tx, {
      userId: user.id,
      action: "CREATE_PURCHASE",
      entity: "Purchase",
      entityId: purchase.id,
      details: { baseId, equipmentTypeId: data.equipmentTypeId, quantity: data.quantity },
      ipAddress: ip,
    });

    return purchase;
  });
};