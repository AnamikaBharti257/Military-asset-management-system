import prisma from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { ROLES } from "../constants/roles.js";
import { resolveBaseId } from "../utils/baseScope.js";
import { buildDateFilter } from "../utils/dateRange.js";
import { getAvailableStock } from "./inventory.service.js";
import { logAction } from "./auditLog.service.js";

export const listTransfers = async (user, { from, to, baseId, equipmentTypeId }) => {
  const scopedBaseId = resolveBaseId(user, baseId);
  const dateFilter = buildDateFilter(from, to);

  return prisma.transfer.findMany({
    where: {
      // a base sees transfers where it is the sender OR the receiver
      ...(scopedBaseId && {
        OR: [{ fromBaseId: scopedBaseId }, { toBaseId: scopedBaseId }],
      }),
      ...(equipmentTypeId && { equipmentTypeId: Number(equipmentTypeId) }),
      ...(dateFilter && { transferDate: dateFilter }),
    },
    orderBy: { transferDate: "desc" },
    include: {
      fromBase: { select: { id: true, name: true } },
      toBase: { select: { id: true, name: true } },
      equipmentType: { select: { id: true, name: true, unit: true } },
      initiatedBy: { select: { id: true, name: true } },
    },
  });
};

export const createTransfer = async (data, user, ip) => {
  // Admin chooses the sender; everyone else always sends from their own base
  const fromBaseId = user.role === ROLES.ADMIN ? data.fromBaseId : resolveBaseId(user);
  if (!fromBaseId) throw new AppError("fromBaseId is required", 400);
  if (fromBaseId === data.toBaseId) {
    throw new AppError("Sender and receiver base must be different", 400);
  }

  return prisma.$transaction(async (tx) => {
    const [fromBase, toBase, equipment] = await Promise.all([
      tx.base.findUnique({ where: { id: fromBaseId } }),
      tx.base.findUnique({ where: { id: data.toBaseId } }),
      tx.equipmentType.findUnique({ where: { id: data.equipmentTypeId } }),
    ]);
    if (!fromBase) throw new AppError("Sender base not found", 404);
    if (!toBase) throw new AppError("Receiver base not found", 404);
    if (!equipment) throw new AppError("Equipment type not found", 404);

    // Stock check (inside the transaction)
    const stock = await getAvailableStock(tx, fromBaseId, data.equipmentTypeId);
    if (data.quantity > stock.available) {
      throw new AppError(
        `Insufficient stock. Available: ${stock.available}, requested: ${data.quantity}`,
        400
      );
    }

    // 1. The transfer record
    const transfer = await tx.transfer.create({
      data: {
        fromBaseId,
        toBaseId: data.toBaseId,
        equipmentTypeId: data.equipmentTypeId,
        quantity: data.quantity,
        transferDate: data.transferDate,
        notes: data.notes,
        initiatedById: user.id,
      },
    });

    // 2. Two ledger rows: sender goes down, receiver goes up
    await tx.assetTransaction.createMany({
      data: [
        {
          baseId: fromBaseId,
          equipmentTypeId: data.equipmentTypeId,
          type: "TRANSFER_OUT",
          quantity: -data.quantity,
          transactionDate: data.transferDate,
          referenceType: "TRANSFER",
          referenceId: transfer.id,
        },
        {
          baseId: data.toBaseId,
          equipmentTypeId: data.equipmentTypeId,
          type: "TRANSFER_IN",
          quantity: data.quantity,
          transactionDate: data.transferDate,
          referenceType: "TRANSFER",
          referenceId: transfer.id,
        },
      ],
    });

    // 3. The audit log
    await logAction(tx, {
      userId: user.id,
      action: "CREATE_TRANSFER",
      entity: "Transfer",
      entityId: transfer.id,
      details: {
        fromBaseId,
        toBaseId: data.toBaseId,
        equipmentTypeId: data.equipmentTypeId,
        quantity: data.quantity,
      },
      ipAddress: ip,
    });

    return transfer;
  });
};