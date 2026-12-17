import { Router } from "express";
import { authMiddleware } from "../../middleware/auth";
import { createClient, getClientById, getClients } from "./clients.controllers";

const router = Router();

// TODO: GET All client
router.get("/", authMiddleware, getClients);

// TODO: GET Client by id
router.get("/:id", authMiddleware, getClientById);

// TODO: Creating a new client
router.post("/", authMiddleware, createClient);

export default router;
