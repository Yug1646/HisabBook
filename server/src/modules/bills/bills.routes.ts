import { Router } from "express";
import { createBill, deleteBill, updateBill } from "./bills.controllers";

const router = Router();

// TODO: To create a new Bill
router.post("/", createBill);

// TODO: To update a bill
router.patch("/:id", updateBill);

// TODO: To delete a bill
router.delete("/:id", deleteBill);

export default router;