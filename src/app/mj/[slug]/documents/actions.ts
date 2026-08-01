"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents, type Game } from "@/lib/db/schema";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { MAX_SIZE, extOf, mimeForExt } from "@/lib/documents/constants";

export type UploadState = { error?: string; ok?: boolean };

/** Résout le JDR après avoir exigé une session MJ. */
async function mjGame(slug: string): Promise<Game | undefined> {
  await requireMj();
  return getGameBySlug(slug);
}

/** Répertoire disque des documents d'un JDR. */
function docsDir(gameId: string): string {
  return path.join(getUploadsDir(), "documents", gameId);
}

/** Upload d'un document (verrouillé par défaut). Validé type + taille. */
export async function uploadDocument(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  const slug = String(formData.get("slug") ?? "");
  const game = await mjGame(slug);
  if (!game) return { error: "JDR introuvable." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Aucun fichier sélectionné." };
  }
  if (file.size > MAX_SIZE) {
    return { error: "Fichier trop volumineux (max 25 Mo)." };
  }
  const ext = extOf(file.name);
  const mime = mimeForExt(ext);
  if (!mime) return { error: "Type de fichier non autorisé." };

  const id = crypto.randomUUID();
  const fileName = `${id}.${ext}`;
  const dir = docsDir(game.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    path.join(dir, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  const maxOrder =
    db
      .select({ m: sql<number>`coalesce(max(${documents.sortOrder}), 0)` })
      .from(documents)
      .where(eq(documents.gameId, game.id))
      .get()?.m ?? 0;

  db.insert(documents)
    .values({
      id,
      gameId: game.id,
      name: file.name.slice(0, 200) || fileName,
      fileName,
      mimeType: mime,
      size: file.size,
      isUnlocked: false,
      sortOrder: maxOrder + 1,
      createdAt: new Date(),
    })
    .run();

  revalidatePath(`/mj/${slug}/documents`);
  return { ok: true };
}

/** Bascule le déverrouillage d'un document (visible/invisible côté joueur). */
export async function toggleDocumentLock(
  slug: string,
  id: string,
): Promise<void> {
  const game = await mjGame(slug);
  if (!game) return;
  const row = db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.gameId, game.id)))
    .get();
  if (!row) return;

  db.update(documents)
    .set({ isUnlocked: !row.isUnlocked })
    .where(and(eq(documents.id, id), eq(documents.gameId, game.id)))
    .run();
  revalidatePath(`/mj/${slug}/documents`);
}

/** Supprime un document (ligne + fichier disque). */
export async function deleteDocument(slug: string, id: string): Promise<void> {
  const game = await mjGame(slug);
  if (!game) return;
  const row = db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.gameId, game.id)))
    .get();
  if (!row) return;

  db.delete(documents)
    .where(and(eq(documents.id, id), eq(documents.gameId, game.id)))
    .run();
  await fs.rm(path.join(docsDir(game.id), row.fileName), { force: true });
  revalidatePath(`/mj/${slug}/documents`);
}
