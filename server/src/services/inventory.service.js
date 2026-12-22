export const getAvailableStock = async (db, baseId, equipmentTypeId) => {
  // Everything the base owns = sum of its ledger rows
  const ledger = await db.assetTransaction.aggregate({
    _sum: { quantity: true },
    where: { baseId, equipmentTypeId },
  });


  const assigned = await db.assignment.aggregate({
    _sum: { quantity: true },
    where: { baseId, equipmentTypeId, status: "ASSIGNED" },
  });

  const total = ledger._sum.quantity ?? 0;
  const held = assigned._sum.quantity ?? 0;

  return { total, assigned: held, available: total - held };
};