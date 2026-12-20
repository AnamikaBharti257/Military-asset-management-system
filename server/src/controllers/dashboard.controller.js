import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/dashboard.service.js";

export const summary = asyncHandler(async (req, res) => {
  res.json(await service.getDashboard(req.user, req.query));
});

export const netMovement = asyncHandler(async (req, res) => {
  res.json(await service.getNetMovementDetails(req.user, req.query));
});