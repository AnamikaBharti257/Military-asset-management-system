import { z } from "zod";

export const createAssignmentSchema = z.object({
  baseId: z.number().int().positive().optional(), // used for Admin only
  equipmentTypeId: z.number().int().positive(),
  quantity: z.number().int().positive("Quantity must be a positive whole number"),
  personnelName: z.string().trim().min(2),
  serviceId: z.string().trim().min(1),
  assignedDate: z.coerce.date(),
  notes: z.string().max(500).optional(),
});