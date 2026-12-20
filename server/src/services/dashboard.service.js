import prisma from "../config/prisma.js";
import { resolveBaseId } from "../utils/baseScope.js";
import { buildDateFilter } from "../utils/dateRange.js";

// Filter for the ledger and assignments (both have baseId + equipmentTypeId)
const buildScope = (user, { baseId, equipmentTypeId }) => {
  const scopedBaseId = resolveBaseId(user, baseId); // non-admins: forced to own base
  return {
    ...(scopedBaseId && { baseId: scopedBaseId }),
    ...(equipmentTypeId && { equipmentTypeId: Number(equipmentTypeId) }),
  };
};

export const getDashboard = async (user, query) => {
  const { from, to } = query;
  const scope = buildScope(user, query);
  const dateFilter = buildDateFilter(from, to);

  // Opening balance: everything before "from"
  let opening = 0;
  if (from) {
    const result = await prisma.assetTransaction.aggregate({
      _sum: { quantity: true },
      where: { ...scope, transactionDate: { lt: new Date(from) } },
    });
    opening = result._sum.quantity ?? 0;
  }

  // Movements inside the range, grouped by type
  const grouped = await prisma.assetTransaction.groupBy({
    by: ["type"],
    _sum: { quantity: true },
    where: { ...scope, ...(dateFilter && { transactionDate: dateFilter }) },
  });
  const sumOf = (type) => grouped.find((g) => g.type === type)?._sum.quantity ?? 0;

  const purchases = sumOf("PURCHASE");
  const transfersIn = sumOf("TRANSFER_IN");
  const transfersOut = -sumOf("TRANSFER_OUT"); // stored negative, show positive
  const expended = -sumOf("EXPENDITURE");

  const netMovement = purchases + transfersIn - transfersOut;
  const closing = opening + netMovement - expended;

  // Assigned in the range
  const assignedResult = await prisma.assignment.aggregate({
    _sum: { quantity: true },
    where: { ...scope, ...(dateFilter && { assignedDate: dateFilter }) },
  });
  const assigned = assignedResult._sum.quantity ?? 0;

  return {
    openingBalance: opening,
    purchases,
    transfersIn,
    transfersOut,
    netMovement,
    expended,
    closingBalance: closing,
    assigned,
  };
};

// Rows behind the Net Movement pop-up
export const getNetMovementDetails = async (user, query) => {
  const { from, to, equipmentTypeId } = query;
  const scopedBaseId = resolveBaseId(user, query.baseId);
  const dateFilter = buildDateFilter(from, to);
  const equipmentFilter = equipmentTypeId ? { equipmentTypeId: Number(equipmentTypeId) } : {};

  const include = {
    equipmentType: { select: { id: true, name: true, unit: true } },
    fromBase: { select: { id: true, name: true } },
    toBase: { select: { id: true, name: true } },
  };

  const [purchases, transfersIn, transfersOut] = await Promise.all([
    prisma.purchase.findMany({
      where: {
        ...(scopedBaseId && { baseId: scopedBaseId }),
        ...equipmentFilter,
        ...(dateFilter && { purchaseDate: dateFilter }),
      },
      orderBy: { purchaseDate: "desc" },
      include: {
        base: { select: { id: true, name: true } },
        equipmentType: include.equipmentType,
      },
    }),
    prisma.transfer.findMany({
      where: {
        ...(scopedBaseId && { toBaseId: scopedBaseId }), // received by this base
        ...equipmentFilter,
        ...(dateFilter && { transferDate: dateFilter }),
      },
      orderBy: { transferDate: "desc" },
      include,
    }),
    prisma.transfer.findMany({
      where: {
        ...(scopedBaseId && { fromBaseId: scopedBaseId }), // sent by this base
        ...equipmentFilter,
        ...(dateFilter && { transferDate: dateFilter }),
      },
      orderBy: { transferDate: "desc" },
      include,
    }),
  ]);

  const total = (rows) => rows.reduce((sum, r) => sum + r.quantity, 0);

  return {
    purchases: { total: total(purchases), rows: purchases },
    transfersIn: { total: total(transfersIn), rows: transfersIn },
    transfersOut: { total: total(transfersOut), rows: transfersOut },
  };
};