"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents, type System } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { MAX_SIZE, extOf, mimeForExt } from "@/lib/documents/constants";

export type UploadState = { error?: string; ok?: boolean };

/** Résout le système après avoir exigé une session MJ. */
async function mjSystem(systemSlug: string): Promise<System | undefined> {
  await requireMj();
  return getSystemBySlug(systemSlug);
}

/** Répertoire disque des documents d'un système. */
function docsDir(systemId: string): string {
  return path.join(getUploadsDir(), "documents", systemId);
}

/** Upload d'un document (verrouillé par défaut). Validé type + taille. */
export async function uploadDocument(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  const systemSlug = String(formData.get("systemSlug") ?? "");
  const system = await mjSystem(systemSlug);
  if (!system) return { error: "Système introuvable." };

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
  const dir = docsDir(system.id);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    path.join(dir, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  const maxOrder =
    db
      .select({ m: sql<number>`coalesce(max(${documents.sortOrder}), 0)` })
      .from(documents)
      .where(eq(documents.systemId, system.id))
      .get()?.m ?? 0;

  db.insert(documents)
    .values({
      id,
      systemId: system.id,
      name: file.name.slice(0, 200) || fileName,
      fileName,
      mimeType: mime,
      size: file.size,
      isUnlocked: false,
      sortOrder: maxOrder + 1,
      createdAt: new Date(),
    })
    .run();

  revalidatePath(`/mj/${systemSlug}/documents`);
  return { ok: true };
}

/** Bascule le déverrouillage d'un document (visible/invisible côté joueur). */
export async function toggleDocumentLock(
  systemSlug: string,
  id: string,
): Promise<void> {
  const system = await mjSystem(systemSlug);
  if (!system) return;
  const row = db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.systemId, system.id)))
    .get();
  if (!row) return;

  db.update(documents)
    .set({ isUnlocked: !row.isUnlocked })
    .where(and(eq(documents.id, id), eq(documents.systemId, system.id)))
    .run();
  revalidatePath(`/mj/${systemSlug}/documents`);
}

/** Supprime un document (ligne + fichier disque). */
export async function deleteDocument(
  systemSlug: string,
  id: string,
): Promise<void> {
  const system = await mjSystem(systemSlug);
  if (!system) return;
  const row = db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.systemId, system.id)))
    .get();
  if (!row) return;

  db.delete(documents)
    .where(and(eq(documents.id, id), eq(documents.systemId, system.id)))
    .run();
  await fs.rm(path.join(docsDir(system.id), row.fileName), { force: true });
  revalidatePath(`/mj/${systemSlug}/documents`);
}
