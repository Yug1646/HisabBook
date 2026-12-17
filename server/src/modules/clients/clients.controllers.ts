import { Request, Response } from "express";
import * as clientServices from "./clients.services";
import { createClientSchema } from "./clients.schemas";

export const getClients = async (req: Request, res: Response) => {
  const result = await clientServices.getClients(req.user!.userId);
  return res.status(200).json(result);
};

export const getClientById = async (req: Request, res: Response) => {
  const clientId = req.params.id;
  const result = await clientServices.getClientById(
    req.user!.userId,
    Number(clientId),
  );
  return res.status(200).json(result);
};

export const createClient = async (req: Request, res: Response) => {
  const data = createClientSchema.parse(req.body);
  const result = await clientServices.createClient(
    req.user!.userId,
    data.clientname,
  );
  return res.status(201).json(result);
};
