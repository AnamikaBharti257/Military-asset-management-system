import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/masterData.service.js";

export const bases = asyncHandler(async (req, res) => {
  res.json(await service.listBases(req.user));
});

export const equipmentTypes = asyncHandler(async (req, res) => {
  res.json(await service.listEquipmentTypes());
});