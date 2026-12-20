import prisma from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { ROLES } from "../constants/roles.js";
import { resolveBaseId } from "../utils/baseScope.js";
import { buildDateFilter } from "../utils/dateRange.js";
import { getAvailableStock } from "./inventory.service.js";
import { logAction } from "./auditLog.service.js";

export const listExpenditures = async (user, { from, to, baseId, equipmentTypeId }) => {
  const scopedBaseId = resolveBaseId(user, baseId);
  const dateFilter = buildDateFilter(from, to);

  return prisma.expenditure.findMany({
    where: {
      ...(scopedBaseId && { baseId: scopedBaseId }),
      ...(equipmentTypeId && { equipmentTypeId: Number(equipmentTypeId) }),
      ...(dateFilter && { expenditureDate: dateFilter }),
    },
    orderBy: { expenditureDate: "desc" },
    include: {
      base: { select: { id: true, name: true } },
      equipmentType: { select: { id: true, name: true, unit: true } },
      createdBy: { select: { id: true, name: true } },
    },
  });
};

export const createExpenditure = async (data, user, ip) => {
  const baseId = user.role === ROLES.ADMIN ? data.baseId : resolveBaseId(user);
  if (!baseId) throw new AppError("baseId is required", 400);

  return prisma.$transaction(async (tx) => {
    const [base, equipment] = await Promise.all([
      tx.base.findUnique({ where: { id: baseId } }),
      tx.equipmentType.findUnique({ where: { id: data.equipmentTypeId } }),
    ]);
    if (!base) throw new AppError("Base not found", 404);
    if (!equipment) throw new AppError("Equipment type not found", 404);

    const stock = await getAvailableStock(tx, baseId, data.equipmentTypeId);
    if (data.quantity > stock.available) {
      throw new AppError(
        `Insufficient available stock. Available: ${stock.available}, requested: ${data.quantity}`,
        400
      );
    }

    // 1. The expenditure record
    const expenditure = await tx.expenditure.create({
      data: {
        baseId,
        equipmentTypeId: data.equipmentTypeId,
        quantity: data.quantity,
        reason: data.reason,
        expenditureDate: data.expenditureDate,
        notes: data.notes,
        createdById: user.id,
      },
    });

    // 2. The ledger entry (negative quantity removes stock)
    await tx.assetTransaction.create({
      data: {
        baseId,
        equipmentTypeId: data.equipmentTypeId,
        type: "EXPENDITURE",
        quantity: -data.quantity,
        transactionDate: data.expenditureDate,
        referenceType: "EXPENDITURE",
        referenceId: expenditure.id,
      },
    });

    // 3. The audit log
    await logAction(tx, {
      userId: user.id,
      action: "CREATE_EXPENDITURE",
      entity: "Expenditure",
      entityId: expenditure.id,
      details: {
        baseId,
        equipmentTypeId: data.equipmentTypeId,
        quantity: data.quantity,
        reason: data.reason,
      },
      ipAddress: ip,
    });

    return expenditure;
  });
};