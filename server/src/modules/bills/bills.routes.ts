import { Router } from "express";
import { createBill, deleteBill, updateBill } from "./bills.controllers";

const router = Router();

// TODO: Create a new bill (client found or created)
router.post("/", createBill);

// TODO: Update a bill by id
router.patch("/:id", updateBill);

// TODO: Delete a bill by id
router.delete("/:id", deleteBill);

export default router;
