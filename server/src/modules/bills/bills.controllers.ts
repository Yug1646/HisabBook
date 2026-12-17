import { Request, Response } from "express";
import * as billServices from "./bills.services";
import { createBillSchema, updateBillSchema } from "./bills.schemas";

//? Create a bill — POST /api/bill
export const createBill = async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const data = createBillSchema.parse(req.body);
  const result = await billServices.createBill(userId, data);
  res.status(201).json(result);
};

//? Update a bill — PATCH /api/bill/:id
export const updateBill = async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const billId = Number(req.params.id);
  const data = updateBillSchema.parse(req.body);
  const result = await billServices.updateBill(userId, billId, data);
  res.status(200).json(result);
};

//? Delete a bill — DELETE /api/bill/:id
export const deleteBill = async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const billId = Number(req.params.id);
  await billServices.deleteBill(userId, billId);
  res.status(200).json({ message: "Bill deleted" });
};
