import { z } from "zod";

export const createExpenditureSchema = z.object({
  baseId: z.number().int().positive().optional(), // used for Admin only
  equipmentTypeId: z.number().int().positive(),
  quantity: z.number().int().positive("Quantity must be a positive whole number"),
  reason: z.enum(["TRAINING", "OPERATION", "DAMAGED", "WRITTEN_OFF"]),
  expenditureDate: z.coerce.date(),
  notes: z.string().max(500).optional(),
});