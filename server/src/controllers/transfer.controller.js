import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/transfer.service.js";

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listTransfers(req.user, req.query));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createTransfer(req.body, req.user, req.ip));
});