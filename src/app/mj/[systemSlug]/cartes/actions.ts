"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { maps, type System } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { MAX_MAP_SIZE, extOf, mimeForImage } from "@/lib/maps/constants";

export type UploadState = { error?: string; ok?: boolean };

/** Résout le système après avoir exigé une session MJ. */
async function mjSystem(systemSlug: string): Promise<System | undefined> {
  await requireMj();
  return getSystemBySlug(systemSlug);
}

/** Répertoire disque des cartes d'un système. */
function mapsDir(systemId: string): string {
  return path.join(getUploadsDir(), "maps", systemId);
}

/** Upload d'une carte (image, verrouillée par défaut). */
export async function uploadMap(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  const systemSlug = String(formData.get("systemSlug") ?? "");
  const system = await mjSystem(systemSlug);
  if (!system) return { error: "Système introuvable." };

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
  const dir = mapsDir(system.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    path.join(dir, imagePath),
    Buffer.from(await file.arrayBuffer()),
  );

  const maxOrder =
    db
      .select({ m: sql<number>`coalesce(max(${maps.sortOrder}), 0)` })
      .from(maps)
      .where(eq(maps.systemId, system.id))
      .get()?.m ?? 0;

  db.insert(maps)
    .values({
      id,
      systemId: system.id,
      name: file.name.slice(0, 200) || imagePath,
      imagePath,
      isUnlocked: false,
      sortOrder: maxOrder + 1,
      createdAt: new Date(),
    })
    .run();

  revalidatePath(`/mj/${systemSlug}/cartes`);
  return { ok: true };
}

/** Bascule le déverrouillage d'une carte (visible/invisible côté joueur). */
export async function toggleMapLock(
  systemSlug: string,
  id: string,
): Promise<void> {
  const system = await mjSystem(systemSlug);
  if (!system) return;
  const row = db
    .select()
    .from(maps)
    .where(and(eq(maps.id, id), eq(maps.systemId, system.id)))
    .get();
  if (!row) return;

  db.update(maps)
    .set({ isUnlocked: !row.isUnlocked })
    .where(and(eq(maps.id, id), eq(maps.systemId, system.id)))
    .run();
  revalidatePath(`/mj/${systemSlug}/cartes`);
}

/** Supprime une carte (ligne + image disque). */
export async function deleteMap(systemSlug: string, id: string): Promise<void> {
  const system = await mjSystem(systemSlug);
  if (!system) return;
  const row = db
    .select()
    .from(maps)
    .where(and(eq(maps.id, id), eq(maps.systemId, system.id)))
    .get();
  if (!row) return;

  db.delete(maps)
    .where(and(eq(maps.id, id), eq(maps.systemId, system.id)))
    .run();
  await fs.rm(path.join(mapsDir(system.id), row.imagePath), { force: true });
  revalidatePath(`/mj/${systemSlug}/cartes`);
}
