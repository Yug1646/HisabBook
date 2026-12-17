//? Thin fetch wrapper — token handling + the backend's { error } shape

import { navigate } from "./router.svelte";

const TOKEN_KEY = "hisabbook_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    //? Stale/expired token on a protected call → drop it and go log in again.
    //? (401 from /auth is a normal failed login — the form shows it instead.)
    if (res.status === 401 && !path.startsWith("/auth")) {
      clearToken();
      navigate("/login");
    }
    //? Backend error shape: { error: "..." }
    const message =
      typeof data.error === "string" ? data.error : "Something went wrong";
    throw new ApiError(message, res.status);
  }

  return data as T;
}
