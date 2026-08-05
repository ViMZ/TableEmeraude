import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { games, mjs, players, systems } from "@/lib/db/schema";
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

/**
 * Compte MJ courant (ligne complète : nom, isAdmin…) ou null. Mémoïsé par
 * requête. Revérifie que le compte existe toujours en base.
 */
export const getCurrentMj = cache(async () => {
  const session = await getMjSession();
  if (!session) return null;
  const mj = await db.query.mjs.findFirst({ where: eq(mjs.id, session.mjId) });
  return mj ?? null;
});

/** Exige un MJ **administrateur**, sinon redirige (login ou tableau de bord). */
export async function requireAdmin() {
  const mj = await getCurrentMj();
  if (!mj) redirect("/mj/login");
  if (!mj.isAdmin) redirect("/mj");
  return mj;
}

/* --------------------------- Résolution Système --------------------------- */

/**
 * Système de jeu par son slug (URL MJ), **scellé au MJ courant** : ne renvoie
 * le système que s'il appartient au MJ connecté. C'est LE point de
 * cloisonnement inter-MJ — toutes les pages système font `getSystemBySlug →
 * notFound`, donc un MJ ne peut atteindre l'arbre (sessions, cartes, docs,
 * fiches, joueurs) d'un autre. Renvoie `undefined` sans session MJ.
 */
export const getSystemBySlug = cache(async (slug: string) => {
  const session = await getMjSession();
  if (!session) return undefined;
  return db.query.systems.findFirst({
    where: and(eq(systems.slug, slug), eq(systems.mjId, session.mjId)),
  });
});

/**
 * Système de jeu par son id, **non scellé** (usage côté joueur : lecture du
 * gabarit via `game.systemId`). Ne pas utiliser comme frontière MJ.
 */
export const getSystemById = cache(async (id: string) => {
  return db.query.systems.findFirst({ where: eq(systems.id, id) });
});

/**
 * Le MJ courant possède-t-il ce système ? Frontière d'autorisation pour les
 * routes API (cartes/documents) qui résolvent par id de ressource.
 */
export const mjOwnsSystem = cache(async (systemId: string) => {
  const session = await getMjSession();
  if (!session) return false;
  const sys = await db.query.systems.findFirst({
    where: and(eq(systems.id, systemId), eq(systems.mjId, session.mjId)),
    columns: { id: true },
  });
  return sys != null;
});

/* --------------------------- Résolution Session --------------------------- */

/** Session par son jeton d'invitation (URL joueurs). */
export const getGameByToken = cache(async (token: string) => {
  return db.query.games.findFirst({ where: eq(games.inviteToken, token) });
});

/** Session par son slug (URL MJ), toujours scopée à son système parent. */
export const getSessionBySlug = cache(
  async (systemId: string, slug: string) => {
    return db.query.games.findFirst({
      where: and(eq(games.systemId, systemId), eq(games.slug, slug)),
    });
  },
);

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
