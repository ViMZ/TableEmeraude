import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { getSessionSecret } from "@/lib/env";

export type MjSession = { role: "mj"; mjId: string };
export type PlayerSession = {
  role: "player";
  gameId: string;
  playerId: string;
};
export type Session = MjSession | PlayerSession;

const ALG = "HS256";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 jours

/** Signe une session en JWT (HS256) valable 30 jours. */
export async function signSession(session: Session): Promise<string> {
  return new SignJWT(session)
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSessionSecret());
}

/** Vérifie et décode un JWT de session ; renvoie null si invalide/expiré. */
export async function verifySession(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      algorithms: [ALG],
    });
    if (payload.role === "mj" && typeof payload.mjId === "string") {
      return { role: "mj", mjId: payload.mjId };
    }
    if (
      payload.role === "player" &&
      typeof payload.gameId === "string" &&
      typeof payload.playerId === "string"
    ) {
      return {
        role: "player",
        gameId: payload.gameId,
        playerId: payload.playerId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export const MJ_COOKIE = "mj_session";

/** Nom du cookie de session joueur, scopé par JDR (connexions parallèles OK). */
export function playerCookieName(gameId: string): string {
  return `pg_${gameId}`;
}

export const SESSION_COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};
