import { z } from "zod";

export const createTransferSchema = z.object({
  fromBaseId: z.number().int().positive().optional(), // used for Admin only
  toBaseId: z.number().int().positive(),
  equipmentTypeId: z.number().int().positive(),
  quantity: z.number().int().positive("Quantity must be a positive whole number"),
  transferDate: z.coerce.date(),
  notes: z.string().max(500).optional(),
});