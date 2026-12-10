import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

const sqlite = new Database("./src/db/sqlite.db");
sqlite.pragma("journal_mode = WAL"); //* better concurrent reads/writes
sqlite.pragma("foreign_keys = ON"); //* enforce references() + cascade

export const db = drizzle(sqlite);
