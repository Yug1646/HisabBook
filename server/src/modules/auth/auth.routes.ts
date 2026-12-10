import { Router } from "express";
import { loginUser, registerUser } from "./auth.controllers";

const router = Router();

// TODO: Register a new user
router.post("/register", registerUser);

// TODO: User Login
router.post("/login", loginUser);

export default router;