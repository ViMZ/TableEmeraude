import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { games, players } from "@/lib/db/schema";
import {
  MJ_COOKIE,
  playerCookieName,
  verifySession,
  type PlayerSession,
} from "./session";

/* --------------------------- Session MJ --------------------------- */

/** Session MJ courante (ou null). Mémoïsée par requête. */
export const getMjSession = cache(async () => {
  const token = (await cookies()).get(MJ_COOKIE)?.value;
  if (!token) return null;
  const session = await verifySession(token);
  return session?.role === "mj" ? session : null;
});

/** Exige une session MJ, sinon redirige vers le login. */
export async function requireMj() {
  const session = await getMjSession();
  if (!session) redirect("/mj/login");
  return session;
}

/* --------------------------- Résolution JDR --------------------------- */

/** JDR par son jeton d'invitation (URL joueurs). */
export const getGameByToken = cache(async (token: string) => {
  return db.query.games.findFirst({ where: eq(games.inviteToken, token) });
});

/** JDR par son slug (URL MJ). */
export const getGameBySlug = cache(async (slug: string) => {
  return db.query.games.findFirst({ where: eq(games.slug, slug) });
});

/* --------------------------- Session joueur --------------------------- */

/**
 * Session joueur pour un JDR donné (ou null). Revérifie que le profil existe
 * TOUJOURS dans CE JDR : c'est la garantie de cloisonnement inter-JDR.
 */
export const getPlayerSession = cache(async (gameId: string) => {
  const token = (await cookies()).get(playerCookieName(gameId))?.value;
  if (!token) return null;

  const session = await verifySession(token);
  if (session?.role !== "player" || session.gameId !== gameId) return null;

  const player = await db.query.players.findFirst({
    where: and(eq(players.id, session.playerId), eq(players.gameId, gameId)),
  });
  if (!player) return null;

  return { session: session as PlayerSession, player };
});

/**
 * Exige un joueur connecté sur ce JDR, sinon redirige vers la sélection de
 * profil (`/j/[token]`).
 */
export async function requirePlayer(gameId: string, inviteToken: string) {
  const current = await getPlayerSession(gameId);
  if (!current) redirect(`/j/${inviteToken}`);
  return current;
}
