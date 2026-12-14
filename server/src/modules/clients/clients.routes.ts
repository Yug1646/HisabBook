import { Router } from "express";
import { createClient, getClientById, getClients } from "./clients.controllers";

const router = Router();

// TODO: Creating a new client
router.post("/", createClient);

// TODO: GET All client
router.get("/client?search=ram", getClients);

// TODO: GET Client by id
router.get("/:id", getClientById);

export default router;
