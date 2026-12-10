import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import billRoutes from "./modules/bills/bills.routes.js";
import clientRoutes from "./modules/clients/clients.routes.js";

const router = Router();

router.use("/api/auth", authRoutes);
router.use("/api/bill", billRoutes);
router.use("/api/client", clientRoutes);

export default router;
