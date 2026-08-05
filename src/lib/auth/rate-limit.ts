import "server-only";
import { headers } from "next/headers";

/**
 * Limiteur de tentatives anti-bruteforce, en mémoire (par processus). Suffisant
 * pour cette app (un seul serveur fly). Clé = surface + IP. Après un seuil
 * d'échecs, blocage à durée **exponentielle** ; remise à zéro sur succès ou
 * après une période d'inactivité.
 *
 * Ce n'est pas une frontière cryptographique : c'est un ralentisseur. Le vrai
 * secret reste le mot de passe (hash scrypt, comparaison à temps constant).
 */

type Entry = { fails: number; blockedUntil: number; lastAt: number };

// Persisté sur globalThis pour survivre au hot-reload dev (comme le client DB).
const g = globalThis as unknown as { __loginRate?: Map<string, Entry> };
const store: Map<string, Entry> = (g.__loginRate ??= new Map());

const THRESHOLD = 5; // échecs tolérés avant blocage
const BASE_LOCK_MS = 60_000; // 1re sanction : 1 min
const MAX_LOCK_MS = 15 * 60_000; // plafond : 15 min
const DECAY_MS = 60 * 60_000; // oubli après 1 h sans tentative
const MAX_ENTRIES = 5000; // garde-fou mémoire

/** IP de l'appelant depuis les en-têtes proxy (fly / standard). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return h.get("fly-client-ip") || h.get("x-real-ip") || "unknown";
}

export type RateVerdict = { ok: true } | { ok: false; retryAfterSec: number };

/** Le caller peut-il tenter une connexion ? (ne modifie pas le compteur). */
export function checkRateLimit(key: string): RateVerdict {
  const e = store.get(key);
  if (!e) return { ok: true };
  const t = Date.now();
  if (t - e.lastAt > DECAY_MS) {
    store.delete(key);
    return { ok: true };
  }
  if (e.blockedUntil > t) {
    return { ok: false, retryAfterSec: Math.ceil((e.blockedUntil - t) / 1000) };
  }
  return { ok: true };
}

/** Enregistre un échec ; arme le blocage exponentiel au-delà du seuil. */
export function recordFailure(key: string): void {
  const t = Date.now();
  if (store.size > MAX_ENTRIES) {
    for (const [k, v] of store) if (t - v.lastAt > DECAY_MS) store.delete(k);
  }
  let e = store.get(key);
  if (!e || t - e.lastAt > DECAY_MS) e = { fails: 0, blockedUntil: 0, lastAt: t };
  e.fails += 1;
  e.lastAt = t;
  if (e.fails >= THRESHOLD) {
    const over = e.fails - THRESHOLD;
    e.blockedUntil = t + Math.min(BASE_LOCK_MS * 2 ** over, MAX_LOCK_MS);
  }
  store.set(key, e);
}

/** Réinitialise le compteur (connexion réussie). */
export function recordSuccess(key: string): void {
  store.delete(key);
}

/** Délai lisible en français pour le message d'erreur. */
export function humanDelay(sec: number): string {
  if (sec < 60) return `${sec} s`;
  return `${Math.ceil(sec / 60)} min`;
}
