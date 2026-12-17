import type { clients } from "../../db/schema";

export const toClientProfileResponse = (
  client: typeof clients.$inferSelect,
) => ({
  id: client.id,
  clientname: client.clientname,
  createdAt: client.createdAt,
});
