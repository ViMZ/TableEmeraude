"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { maps, type Game } from "@/lib/db/schema";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { MAX_MAP_SIZE, extOf, mimeForImage } from "@/lib/maps/constants";

export type UploadState = { error?: string; ok?: boolean };

/** Résout le JDR après avoir exigé une session MJ. */
async function mjGame(slug: string): Promise<Game | undefined> {
  await requireMj();
  return getGameBySlug(slug);
}

/** Répertoire disque des cartes d'un JDR. */
function mapsDir(gameId: string): string {
  return path.join(getUploadsDir(), "maps", gameId);
}

/** Upload d'une carte (image, verrouillée par défaut). */
export async function uploadMap(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  const slug = String(formData.get("slug") ?? "");
  const game = await mjGame(slug);
  if (!game) return { error: "JDR introuvable." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Aucune image sélectionnée." };
  }
  if (file.size > MAX_MAP_SIZE) {
    return { error: "Image trop volumineuse (max 15 Mo)." };
  }
  const ext = extOf(file.name);
  if (!mimeForImage(ext)) {
    return { error: "Format non supporté (png, jpg, webp, gif)." };
  }

  const id = crypto.randomUUID();
  const imagePath = `${id}.${ext}`;
  const dir = mapsDir(game.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    path.join(dir, imagePath),
    Buffer.from(await file.arrayBuffer()),
  );

  const maxOrder =
    db
      .select({ m: sql<number>`coalesce(max(${maps.sortOrder}), 0)` })
      .from(maps)
      .where(eq(maps.gameId, game.id))
      .get()?.m ?? 0;

  db.insert(maps)
    .values({
      id,
      gameId: game.id,
      name: file.name.slice(0, 200) || imagePath,
      imagePath,
      isUnlocked: false,
      sortOrder: maxOrder + 1,
      createdAt: new Date(),
    })
    .run();

  revalidatePath(`/mj/${slug}/cartes`);
  return { ok: true };
}

/** Bascule le déverrouillage d'une carte (visible/invisible côté joueur). */
export async function toggleMapLock(slug: string, id: string): Promise<void> {
  const game = await mjGame(slug);
  if (!game) return;
  const row = db
    .select()
    .from(maps)
    .where(and(eq(maps.id, id), eq(maps.gameId, game.id)))
    .get();
  if (!row) return;

  db.update(maps)
    .set({ isUnlocked: !row.isUnlocked })
    .where(and(eq(maps.id, id), eq(maps.gameId, game.id)))
    .run();
  revalidatePath(`/mj/${slug}/cartes`);
}

/** Supprime une carte (ligne + image disque). */
export async function deleteMap(slug: string, id: string): Promise<void> {
  const game = await mjGame(slug);
  if (!game) return;
  const row = db
    .select()
    .from(maps)
    .where(and(eq(maps.id, id), eq(maps.gameId, game.id)))
    .get();
  if (!row) return;

  db.delete(maps)
    .where(and(eq(maps.id, id), eq(maps.gameId, game.id)))
    .run();
  await fs.rm(path.join(mapsDir(game.id), row.imagePath), { force: true });
  revalidatePath(`/mj/${slug}/cartes`);
}
