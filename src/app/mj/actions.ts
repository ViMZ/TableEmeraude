"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { requireMj } from "@/lib/auth/dal";
import { verifyPassword } from "@/lib/auth/password";
import {
  MJ_COOKIE,
  SESSION_COOKIE_OPTS,
  signSession,
} from "@/lib/auth/session";
import { getMjPasswordHash } from "@/lib/env";
import { newId, newInviteToken, slugify } from "@/lib/ids";

export type ActionState = { error?: string };

/** Connexion MJ par mot de passe unique. */
export async function mjLogin(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const password = z
    .string()
    .min(1)
    .safeParse(formData.get("password"));
  if (!password.success) return { error: "Mot de passe requis." };

  if (!verifyPassword(password.data, getMjPasswordHash())) {
    return { error: "Mot de passe incorrect." };
  }

  const token = await signSession({ role: "mj" });
  (await cookies()).set(MJ_COOKIE, token, SESSION_COOKIE_OPTS);
  redirect("/mj");
}

/** Déconnexion MJ. */
export async function mjLogout(): Promise<void> {
  (await cookies()).delete(MJ_COOKIE);
  redirect("/mj/login");
}

/** Crée un JDR (slug unique + jeton d'invitation) et redirige vers sa vue. */
export async function createGame(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireMj();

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
      .select({ id: games.id })
      .from(games)
      .where(eq(games.slug, slug))
      .get();
    if (!existing) break;
    slug = `${base}-${newInviteToken().slice(0, 4).toLowerCase()}`;
  }

  db.insert(games)
    .values({ id: newId(), name, slug, inviteToken: newInviteToken() })
    .run();

  redirect(`/mj/${slug}`);
}
