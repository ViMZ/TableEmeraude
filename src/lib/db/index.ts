import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { isNull } from "drizzle-orm";
import { getDataDir, getDbPath } from "@/lib/env";
import { newId } from "@/lib/ids";
import * as schema from "./schema";

type Db = ReturnType<typeof createDb>;

// Singleton stocké sur globalThis pour survivre au hot-reload de Next en dev
// (et n'ouvrir la base qu'une fois par processus en prod).
const globalForDb = globalThis as unknown as {
  __tableEmeraudeDb?: Db;
};

function createDb() {
  fs.mkdirSync(getDataDir(), { recursive: true });

  const sqlite = new Database(getDbPath());
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  const database = drizzle(sqlite, { schema });

  // Applique les migrations à la première ouverture (idempotent).
  migrate(database, { migrationsFolder: path.join(process.cwd(), "drizzle") });

  // Amorçage multi-MJ (idempotent) : crée le compte admin depuis
  // `MJ_PASSWORD_HASH` si aucun MJ n'existe, puis rattache les systèmes
  // orphelins (existant migré depuis le mono-MJ) à cet admin.
  const mjRows = database
    .select({ id: schema.mjs.id, isAdmin: schema.mjs.isAdmin })
    .from(schema.mjs)
    .all();
  let admin = mjRows.find((m) => m.isAdmin) ?? mjRows[0];
  if (mjRows.length === 0 && process.env.MJ_PASSWORD_HASH) {
    const id = newId();
    database
      .insert(schema.mjs)
      .values({
        id,
        name: process.env.MJ_NAME?.trim() || "MJ",
        passwordHash: process.env.MJ_PASSWORD_HASH,
        isAdmin: true,
      })
      .run();
    admin = { id, isAdmin: true };
  }
  if (admin) {
    database
      .update(schema.systems)
      .set({ mjId: admin.id })
      .where(isNull(schema.systems.mjId))
      .run();
  }

  return database;
}

/**
 * Connexion **paresseuse** : la base n'est ouverte (et les migrations
 * appliquées) qu'au premier accès réel, jamais au simple import du module.
 *
 * C'est essentiel pour le build : `next build` évalue les modules de route en
 * parallèle (« Collecting page data using N workers ») et plusieurs routes
 * importent `db`. Une init au chargement ferait courir plusieurs workers à
 * ouvrir et **migrer le même fichier SQLite vierge simultanément** → course sur
 * les `CREATE TABLE` (SQLITE_BUSY) qui casse le build de façon non déterministe.
 * En paresseux, aucun worker de build ne touche la base ; seule une requête au
 * runtime déclenche l'ouverture.
 */
function getDb(): Db {
  if (!globalForDb.__tableEmeraudeDb) {
    globalForDb.__tableEmeraudeDb = createDb();
  }
  return globalForDb.__tableEmeraudeDb;
}

/**
 * Proxy vers la connexion réelle : chaque accès (`db.select`, `db.insert`, …)
 * résout la base paresseusement via `getDb()`. L'interface reste identique à un
 * client Drizzle classique pour tous les appelants.
 */
export const db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    const real = getDb() as object;
    const value = Reflect.get(real, prop, receiver);
    return typeof value === "function" ? value.bind(real) : value;
  },
}) as Db;

export { schema };
