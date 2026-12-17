import { Router } from "express";
import { authLimiter } from "./middleware/rateLimit.js";
import { authMiddleware } from "./middleware/auth.js";
import authRoutes from "./modules/auth/auth.routes.js";
import billRoutes from "./modules/bills/bills.routes.js";
import clientRoutes from "./modules/clients/clients.routes.js";

const router = Router();

//? PUBLIC — register + login (strict rate limit against brute force)
router.use("/api/auth", authLimiter, authRoutes);

//? Everything below this line requires a valid token
router.use(authMiddleware);

router.use("/api/client", clientRoutes);
router.use("/api/bill", billRoutes);

export default router;
