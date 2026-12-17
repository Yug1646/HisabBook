import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { bills, clients } from "../../db/schema";
import { AppError } from "../../utils/AppError";
import { toClientProfileResponse } from "./clients.dto";

//? GET All clients
export const getClients = async (userId: number) => {
  return await db.select().from(clients).where(eq(clients.userId, userId));
};

//? GET Client by ID — client + its bills (the ledger page data)
export const getClientById = async (userId: number, clientId: number) => {
  const [client] = await db
    .select()
    .from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.userId, userId)));

  if (!client) throw new AppError(404, "Client not found");

  const clientBills = await db
    .select()
    .from(bills)
    .where(eq(bills.clientId, clientId))
    .orderBy(desc(bills.billDate)); //? newest entry first — how a ledger is read

  return {
    ...toClientProfileResponse(client),
    bills: clientBills,
  };
};

//? CREATE new Client
export const createClient = async (userId: number, clientname: string) => {
  const existing = await db
    .select()
    .from(clients)
    .where(and(eq(clients.userId, userId), eq(clients.clientname, clientname)));

  if (existing.length > 0) {
    throw new AppError(409, "Client Already exists");
  }

  const [created] = await db
    .insert(clients)
    .values({ userId, clientname })
    .returning();

  return toClientProfileResponse(created);
};

export const findOrCreateClient = async (
  userId: number,
  clientname: string,
) => {
  const existing = await db
    .select()
    .from(clients)
    .where(and(eq(clients.userId, userId), eq(clients.clientname, clientname)));

  if (existing.length > 0) {
    return toClientProfileResponse(existing[0]);
  }

  const [created] = await db
    .insert(clients)
    .values({ userId, clientname })
    .returning();

  return toClientProfileResponse(created);
};
