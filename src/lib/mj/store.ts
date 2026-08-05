import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { asc, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { games, mjs, systems } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { getUploadsDir } from "@/lib/env";
import { newId } from "@/lib/ids";

/** Compte MJ enrichi pour la page de gestion (admin). */
export type MjAccount = {
  id: string;
  name: string;
  isAdmin: boolean;
  createdAt: Date;
  systemCount: number;
};

/** Tous les comptes MJ (admin d'abord, puis par nom) avec leur nb de systèmes. */
export function listMjAccounts(): MjAccount[] {
  const rows = db
    .select({
      id: mjs.id,
      name: mjs.name,
      isAdmin: mjs.isAdmin,
      createdAt: mjs.createdAt,
      systemCount: count(systems.id),
    })
    .from(mjs)
    .leftJoin(systems, eq(systems.mjId, mjs.id))
    .groupBy(mjs.id)
    .orderBy(desc(mjs.isAdmin), asc(mjs.name))
    .all();
  return rows.map((r) => ({ ...r, systemCount: Number(r.systemCount) }));
}

export function getMjById(id: string) {
  return db.select().from(mjs).where(eq(mjs.id, id)).get();
}

/**
 * Ce mot de passe est-il déjà utilisé par un compte (autre que `exceptId`) ?
 * La connexion se fait par mot de passe seul → ils doivent être distincts.
 */
export function passwordInUse(password: string, exceptId?: string): boolean {
  return db
    .select({ id: mjs.id, passwordHash: mjs.passwordHash })
    .from(mjs)
    .all()
    .some((m) => m.id !== exceptId && verifyPassword(password, m.passwordHash));
}

/** Crée un compte MJ (non admin). Renvoie son id. */
export function createMjAccount(name: string, passwordHash: string): string {
  const id = newId();
  db.insert(mjs).values({ id, name, passwordHash, isAdmin: false }).run();
  return id;
}

/** Remplace le mot de passe d'un compte. */
export function setMjPassword(id: string, passwordHash: string): void {
  db.update(mjs).set({ passwordHash }).where(eq(mjs.id, id)).run();
}

/**
 * Supprime un compte MJ et **tout** ce qu'il possède. La FK `systems.mj_id`
 * n'a pas d'action `ON DELETE` (limite du `ALTER TABLE` SQLite) → on supprime
 * d'abord chaque système (dont la cascade efface sessions, joueurs, fiches,
 * notes, jets) et ses fichiers disque, puis le compte lui-même.
 */
export async function deleteMjAccount(id: string): Promise<void> {
  const owned = db
    .select({ id: systems.id })
    .from(systems)
    .where(eq(systems.mjId, id))
    .all();

  const uploads = getUploadsDir();
  for (const s of owned) {
    // Sessions du système (pour nettoyer leurs photos) avant la cascade FK.
    const gameRows = db
      .select({ id: games.id })
      .from(games)
      .where(eq(games.systemId, s.id))
      .all();
    db.delete(systems).where(eq(systems.id, s.id)).run();
    for (const g of gameRows) {
      await fs.rm(path.join(uploads, "avatars", g.id), {
        recursive: true,
        force: true,
      });
    }
    await fs.rm(path.join(uploads, "maps", s.id), {
      recursive: true,
      force: true,
    });
    await fs.rm(path.join(uploads, "documents", s.id), {
      recursive: true,
      force: true,
    });
  }
  db.delete(mjs).where(eq(mjs.id, id)).run();
}
