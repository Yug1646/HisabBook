import { z } from "zod";

//? A bill references an existing client by id, OR names a new one —
//? the service runs find-or-create when only clientname is given.
export const createBillSchema = z
  .object({
    clientId: z.number().int().positive().optional(),
    clientname: z.string().trim().min(1).max(50).optional(),
    amount: z
      .number()
      .int()
      .positive({ message: "Amount must be a positive amount in paise" }),
    billDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "billDate must be YYYY-MM-DD"),
    note: z.string().trim().max(200).optional(),
  })
  .refine((data) => data.clientId !== undefined || data.clientname !== undefined, {
    message: "Provide clientId (existing client) or clientname (new client)",
    path: ["clientId"],
  });

//? Partial edit from the ledger table — at least one field must be present
export const updateBillSchema = z
  .object({
    amount: z.number().int().positive().optional(),
    billDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "billDate must be YYYY-MM-DD")
      .optional(),
    note: z.string().trim().max(200).nullable().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "Provide at least one field to update",
  });

export type CreateBillInput = z.infer<typeof createBillSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
