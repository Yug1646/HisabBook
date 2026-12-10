import { Request, Response } from "express";
import { loginSchema, registerSchema } from "./auth.schema";
import { authenticateUser, createUser } from "./auth.services";
import { signToken } from "../../utils/jwt";

//? Register a User
export const registerUser = async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const result = await createUser(data.username, data.email, data.password);
  res.status(201).json(result);
};

//? User Login
export const loginUser = async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const user = await authenticateUser(data.email, data.password);
  const token = signToken(user.id);
  res.status(200).json({ token, user });
};
