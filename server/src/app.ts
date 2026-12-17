import express from "express";
import type { Request, Response } from "express";
import router from "./router.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { errorHandler } from "./middleware/error.js";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());
app.use(apiLimiter);
app.use(router);
app.use(errorHandler);

app.get("/api", (req: Request, res: Response) => {
  res.status(200).json({ message: "Welcome to HisabBook !!!" });
});

export default app;
