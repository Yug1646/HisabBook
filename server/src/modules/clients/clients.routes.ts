import { Router } from "express";
import { createClient, getClientById, getClients } from "./clients.controllers";

const router = Router();

// TODO: GET All client
router.get("/", getClients);

// TODO: GET Client by id
router.get("/:id", getClientById);

// TODO: Creating a new client
router.post("/", createClient);

export default router;
