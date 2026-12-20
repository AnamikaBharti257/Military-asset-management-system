import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/expenditure.service.js";

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listExpenditures(req.user, req.query));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createExpenditure(req.body, req.user, req.ip));
});