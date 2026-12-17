//? Shared API types — mirrors the Express backend models

export type Client = {
  id: number;
  userId?: number;
  clientname: string;
  phone?: string | null;
  createdAt?: string;
  //? Provided once the backend adds the join/aggregate to getClients
  lastEntry?: string | null;
  total?: number;
};

export type Bill = {
  id: number;
  clientId: number;
  amount: number; // paise
  billDate: string; // YYYY-MM-DD
  note?: string | null;
  createdAt?: string;
};

//? GET /api/client/:id contract — client + its bills (ledger page)
export type ClientWithBills = Client & {
  bills?: Bill[];
};

export type AuthResponse = {
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
    systemRole: string;
  };
};
