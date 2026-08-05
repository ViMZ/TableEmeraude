import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { diceRolls, notes, players } from "@/lib/db/schema";
import { getUploadsDir } from "@/lib/env";

/** Profil joueur d'une session, enrichi pour le tableau de bord MJ. */
export type SessionPlayer = {
  id: string;
  name: string;
  createdAt: Date;
  lastSeenAt: Date | null;
  rollCount: number;
};

/**
 * Profils d'une session, triés par nom, avec le nombre de jets de chacun.
 * Toujours scopé au `gameId` (cloisonnement).
 */
export function listSessionPlayers(gameId: string): SessionPlayer[] {
  const rows = db
    .select({
      id: players.id,
      name: players.name,
      createdAt: players.createdAt,
      lastSeenAt: players.lastSeenAt,
      rollCount: sql<number>`count(${diceRolls.id})`,
    })
    .from(players)
    .leftJoin(diceRolls, eq(diceRolls.playerId, players.id))
    .where(eq(players.gameId, gameId))
    .groupBy(players.id)
    .orderBy(asc(players.name))
    .all();
  return rows.map((r) => ({ ...r, rollCount: Number(r.rollCount) }));
}

/** Un profil joueur, revérifié comme appartenant à CETTE session. */
export function getSessionPlayer(gameId: string, playerId: string) {
  return db
    .select()
    .from(players)
    .where(and(eq(players.id, playerId), eq(players.gameId, gameId)))
    .get();
}

/**
 * Supprime un profil joueur de la session. La cascade FK efface sa fiche et ses
 * jets ; les **notes** n'ont pas de FK joueur (`owner` = texte) → on les efface
 * explicitement. Renvoie `false` si le profil n'appartient pas à la session.
 */
export async function deleteSessionPlayer(
  gameId: string,
  playerId: string,
): Promise<boolean> {
  const player = getSessionPlayer(gameId, playerId);
  if (!player) return false;

  db.delete(notes)
    .where(and(eq(notes.gameId, gameId), eq(notes.owner, playerId)))
    .run();
  db.delete(players).where(eq(players.id, playerId)).run();
  // Photos du personnage (pas de FK, fichiers disque).
  await fs.rm(path.join(getUploadsDir(), "avatars", gameId, playerId), {
    recursive: true,
    force: true,
  });
  return true;
}
