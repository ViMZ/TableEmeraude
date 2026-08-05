import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { getDataDir, getDbPath } from "@/lib/env";
import * as schema from "./schema";

// Singleton stocké sur globalThis pour survivre au hot-reload de Next en dev.
const globalForDb = globalThis as unknown as {
  __tableEmeraudeDb?: ReturnType<typeof createDb>;
};

function createDb() {
  fs.mkdirSync(getDataDir(), { recursive: true });

  const sqlite = new Database(getDbPath());
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  const db = drizzle(sqlite, { schema });

  // Applique les migrations au démarrage (idempotent).
  migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });

  return db;
}

export const db = globalForDb.__tableEmeraudeDb ?? createDb();
if (process.env.NODE_ENV !== "production") {
  globalForDb.__tableEmeraudeDb = db;
}

export { schema };
