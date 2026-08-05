"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { mjs, systems } from "@/lib/db/schema";
import { requireMj } from "@/lib/auth/dal";
import { verifyPassword } from "@/lib/auth/password";
import {
  MJ_COOKIE,
  SESSION_COOKIE_OPTS,
  signSession,
} from "@/lib/auth/session";
import {
  checkRateLimit,
  clientIp,
  humanDelay,
  recordFailure,
  recordSuccess,
} from "@/lib/auth/rate-limit";
import { newId, newInviteToken, slugify } from "@/lib/ids";

export type ActionState = { error?: string };

/**
 * Connexion MJ **par mot de passe seul** : le mot de passe identifie le compte.
 * On parcourt les comptes et on vérifie le hash (les mots de passe sont
 * distincts entre comptes, garanti à la création). Peu de comptes → coût
 * négligeable.
 */
export async function mjLogin(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = z.string().min(1).safeParse(formData.get("password"));
  if (!password.success) return { error: "Mot de passe requis." };

  // Anti-bruteforce (par IP), vérifié AVANT le scrypt pour éviter le DoS CPU.
  const rlKey = `mj:${await clientIp()}`;
  const gate = checkRateLimit(rlKey);
  if (!gate.ok) {
    return {
      error: `Trop de tentatives. Réessaie dans ${humanDelay(gate.retryAfterSec)}.`,
    };
  }

  const accounts = db.select().from(mjs).all();
  const match = accounts.find((m) =>
    verifyPassword(password.data, m.passwordHash),
  );
  if (!match) {
    recordFailure(rlKey);
    return { error: "Mot de passe incorrect." };
  }
  recordSuccess(rlKey);

  const token = await signSession({ role: "mj", mjId: match.id });
  (await cookies()).set(MJ_COOKIE, token, SESSION_COOKIE_OPTS);
  redirect("/mj");
}

/** Déconnexion MJ. */
export async function mjLogout(): Promise<void> {
  (await cookies()).delete(MJ_COOKIE);
  redirect("/mj/login");
}

/** Crée un système de jeu (slug unique) et redirige vers sa vue. */
export async function createSystem(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await requireMj();

  const parsed = z
    .string()
    .trim()
    .min(1, "Nom requis.")
    .max(80, "Nom trop long.")
    .safeParse(formData.get("name"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Nom invalide." };
  }
  const name = parsed.data;

  // Slug unique : suffixe court en cas de collision.
  const base = slugify(name);
  let slug = base;
  for (let i = 0; i < 20; i++) {
    const existing = db
      .select({ id: systems.id })
      .from(systems)
      .where(eq(systems.slug, slug))
      .get();
    if (!existing) break;
    slug = `${base}-${newInviteToken().slice(0, 4).toLowerCase()}`;
  }

  db.insert(systems)
    .values({ id: newId(), mjId: session.mjId, name, slug })
    .run();

  redirect(`/mj/${slug}`);
}
