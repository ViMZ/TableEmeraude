"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { characterSheets, games, players } from "@/lib/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  SESSION_COOKIE_OPTS,
  playerCookieName,
  signSession,
} from "@/lib/auth/session";
import {
  checkRateLimit,
  clientIp,
  humanDelay,
  recordFailure,
  recordSuccess,
} from "@/lib/auth/rate-limit";
import { newId } from "@/lib/ids";

export type PlayerActionState = { error?: string };

const nameSchema = z
  .string()
  .trim()
  .min(1, "Nom requis.")
  .max(40, "Nom trop long.");
const passwordSchema = z
  .string()
  .min(3, "Mot de passe trop court (3 caractères min).")
  .max(100);

/** Résout le JDR à partir du jeton d'invitation (jamais depuis le client). */
function resolveGame(token: string) {
  return db.select().from(games).where(eq(games.inviteToken, token)).get();
}

/** Ouvre la session joueur (cookie scopé par JDR) et revient à l'espace. */
async function openSession(gameId: string, playerId: string, token: string) {
  const jwt = await signSession({ role: "player", gameId, playerId });
  (await cookies()).set(
    playerCookieName(gameId),
    jwt,
    SESSION_COOKIE_OPTS,
  );
  redirect(`/j/${token}`);
}

/** Crée un nouvel espace joueur (nom + mot de passe) dans ce JDR. */
export async function createPlayer(
  _prev: PlayerActionState,
  formData: FormData,
): Promise<PlayerActionState> {
  const token = String(formData.get("token") ?? "");
  const game = resolveGame(token);
  if (!game) return { error: "Lien de partie invalide." };

  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0].message };

  // Nom unique au sein du JDR.
  const taken = db
    .select({ id: players.id })
    .from(players)
    .where(and(eq(players.gameId, game.id), eq(players.name, name.data)))
    .get();
  if (taken) {
    return { error: "Ce nom existe déjà. Choisis-en un autre." };
  }

  const playerId = newId();
  db.insert(players)
    .values({
      id: playerId,
      gameId: game.id,
      name: name.data,
      passwordHash: hashPassword(password.data),
    })
    .run();
  // Fiche vide associée d'emblée.
  db.insert(characterSheets)
    .values({ id: newId(), gameId: game.id, playerId })
    .run();

  await openSession(game.id, playerId, token);
  return {};
}

/** Reconnecte un joueur existant à son espace. */
export async function loginPlayer(
  _prev: PlayerActionState,
  formData: FormData,
): Promise<PlayerActionState> {
  const token = String(formData.get("token") ?? "");
  const game = resolveGame(token);
  if (!game) return { error: "Lien de partie invalide." };

  const playerId = String(formData.get("playerId") ?? "");
  const password = String(formData.get("password") ?? "");

  // Anti-bruteforce (par JDR + IP), vérifié AVANT le scrypt.
  const rlKey = `pl:${game.id}:${await clientIp()}`;
  const gate = checkRateLimit(rlKey);
  if (!gate.ok) {
    return {
      error: `Trop de tentatives. Réessaie dans ${humanDelay(gate.retryAfterSec)}.`,
    };
  }

  // Le profil doit appartenir à CE JDR (cloisonnement).
  const player = db
    .select()
    .from(players)
    .where(and(eq(players.id, playerId), eq(players.gameId, game.id)))
    .get();
  if (!player || !verifyPassword(password, player.passwordHash)) {
    recordFailure(rlKey);
    return { error: "Mot de passe incorrect." };
  }
  recordSuccess(rlKey);

  db.update(players)
    .set({ lastSeenAt: new Date() })
    .where(eq(players.id, player.id))
    .run();

  await openSession(game.id, player.id, token);
  return {};
}

/** Déconnexion du joueur pour ce JDR. */
export async function logoutPlayer(token: string, gameId: string) {
  (await cookies()).delete(playerCookieName(gameId));
  redirect(`/j/${token}`);
}
