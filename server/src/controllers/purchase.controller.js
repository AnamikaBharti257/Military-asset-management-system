import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/purchase.service.js";

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listPurchases(req.user, req.query));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createPurchase(req.body, req.user, req.ip));
});