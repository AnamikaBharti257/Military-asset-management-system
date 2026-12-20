import { asyncHandler } from "../utils/asyncHandler.js";
import * as service from "../services/assignment.service.js";

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listAssignments(req.user, req.query));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createAssignment(req.body, req.user, req.ip));
});