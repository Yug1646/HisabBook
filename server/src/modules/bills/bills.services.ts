import { and, desc, eq } from "drizzle-orm";
import { db } from "../../db";
import { bills, clients } from "../../db/schema";
import { AppError } from "../../utils/AppError";
import { findOrCreateClient } from "../clients/clients.services";
import type { CreateBillInput, UpdateBillInput } from "./bills.schemas";

//? CREATE — the add-entry flow: existing client by id, or find-or-create by name.
//? Every path verifies the client belongs to THIS user before inserting.
export const createBill = async (userId: number, input: CreateBillInput) => {
  let clientId: number;

  if (input.clientId !== undefined) {
    const [client] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(and(eq(clients.id, input.clientId), eq(clients.userId, userId)));

    if (!client) throw new AppError(404, "Client not found");
    clientId = client.id;
  } else {
    //? clientname only → find-or-create (this is how a brand-new customer is added)
    const client = await findOrCreateClient(userId, input.clientname!);
    clientId = client.id;
  }

  const [created] = await db
    .insert(bills)
    .values({
      clientId,
      amount: input.amount,
      billDate: input.billDate,
      note: input.note ?? null,
    })
    .returning();

  return created;
};

//? UPDATE — ownership via JOIN: the bill must belong to a client of THIS user
export const updateBill = async (
  userId: number,
  billId: number,
  data: UpdateBillInput,
) => {
  const [owned] = await db
    .select({ id: bills.id })
    .from(bills)
    .innerJoin(clients, eq(bills.clientId, clients.id))
    .where(and(eq(bills.id, billId), eq(clients.userId, userId)));

  if (!owned) throw new AppError(404, "Bill not found");

  const [updated] = await db
    .update(bills)
    .set(data)
    .where(eq(bills.id, billId))
    .returning();

  return updated;
};

//? DELETE — same ownership rule as update
export const deleteBill = async (userId: number, billId: number) => {
  const [owned] = await db
    .select({ id: bills.id })
    .from(bills)
    .innerJoin(clients, eq(bills.clientId, clients.id))
    .where(and(eq(bills.id, billId), eq(clients.userId, userId)));

  if (!owned) throw new AppError(404, "Bill not found");

  await db.delete(bills).where(eq(bills.id, billId));
};
