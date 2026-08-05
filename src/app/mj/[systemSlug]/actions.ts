"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { games, systems } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { newId, newInviteToken, slugify } from "@/lib/ids";

export type ActionState = { error?: string };

/** Crée une session à partir d'un système (slug unique + jeton) et y redirige. */
export async function createSession(
  systemSlug: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return { error: "Système introuvable." };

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

  // Slug unique (les slugs de session sont uniques globalement).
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
    .values({
      id: newId(),
      systemId: system.id,
      name,
      slug,
      inviteToken: newInviteToken(),
    })
    .run();

  redirect(`/mj/${systemSlug}/s/${slug}`);
}

/**
 * Supprime un système ENTIER : la cascade FK efface ses sessions et toutes les
 * données joueur (fiches, notes, jets), ainsi que ses cartes et documents. Les
 * fichiers disque du système (cartes + documents) sont retirés manuellement.
 */
export async function deleteSystem(systemSlug: string): Promise<void> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return;

  // Sessions du système (leurs ids servent au nettoyage des photos) avant la
  // cascade FK qui les efface.
  const gameRows = db
    .select({ id: games.id })
    .from(games)
    .where(eq(games.systemId, system.id))
    .all();

  db.delete(systems).where(eq(systems.id, system.id)).run();

  const uploads = getUploadsDir();
  for (const g of gameRows) {
    await fs.rm(path.join(uploads, "avatars", g.id), {
      recursive: true,
      force: true,
    });
  }
  await fs.rm(path.join(uploads, "maps", system.id), {
    recursive: true,
    force: true,
  });
  await fs.rm(path.join(uploads, "documents", system.id), {
    recursive: true,
    force: true,
  });

  redirect("/mj");
}

/**
 * Supprime une SESSION : la cascade FK efface ses joueurs, fiches, notes et
 * jets. Les cartes/documents (niveau système) ne sont pas touchés.
 */
export async function deleteSession(
  systemSlug: string,
  sessionSlug: string,
): Promise<void> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return;
  const session = db
    .select({ id: games.id })
    .from(games)
    .where(and(eq(games.systemId, system.id), eq(games.slug, sessionSlug)))
    .get();
  if (!session) return;

  db.delete(games).where(eq(games.id, session.id)).run();
  // Photos des personnages de cette session (pas de FK, fichiers disque).
  await fs.rm(path.join(getUploadsDir(), "avatars", session.id), {
    recursive: true,
    force: true,
  });
  redirect(`/mj/${systemSlug}`);
}
