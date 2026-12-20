import { z } from "zod";

export const createPurchaseSchema = z.object({
  baseId: z.number().int().positive().optional(), // used for Admin only
  equipmentTypeId: z.number().int().positive(),
  quantity: z.number().int().positive("Quantity must be a positive whole number"),
  purchaseDate: z.coerce.date(),
  notes: z.string().max(500).optional(),
});