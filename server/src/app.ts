import express from "express";
import type { Request, Response } from "express";
import router from "./router.js";

const app = express();

app.use(express.json());
app.use(router);

app.get("/api", (req: Request, res: Response) => {
  res.status(200).json({ message: "Welcome to HisabBook !!!" });
});

export default app;
