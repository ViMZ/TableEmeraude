"use server";

import fs from "node:fs/promises";
import path from "node:path";
import { getGameByToken, getPlayerSession, getSystemById } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { extOf, mimeForImage } from "@/lib/maps/constants";
import { parseTemplate } from "@/lib/sheets/resolve";

export type ImageUploadState = { error?: string; value?: string };

/** Taille max d'une photo de personnage (5 Mo). Couvert par le bodySizeLimit. */
const MAX_CHARACTER_IMAGE = 5 * 1024 * 1024;

/** Répertoire disque des photos d'un joueur (scopé JDR + joueur). */
function avatarsDir(gameId: string, playerId: string): string {
  return path.join(getUploadsDir(), "avatars", gameId, playerId);
}

/** Nom de fichier sûr dérivé de l'id de champ (basename, jamais du client brut). */
function safeFieldId(fieldId: string): string {
  return fieldId.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
}

/** Le champ existe-t-il dans le gabarit ET est-il bien de type image ? */
function isImageField(config: unknown, fieldId: string): boolean {
  const template = parseTemplate(config);
  if (!template) return false;
  for (const s of template.sections) {
    if (s.kind !== "informations") continue;
    for (const f of s.items) if (f.id === fieldId && f.type === "image") return true;
  }
  return false;
}

/** Efface tout fichier existant pour ce champ (une photo par champ). */
async function removeExisting(dir: string, safeId: string): Promise<void> {
  const entries = await fs.readdir(dir).catch(() => [] as string[]);
  await Promise.all(
    entries
      .filter((f) => f.startsWith(`${safeId}.`))
      .map((f) => fs.rm(path.join(dir, f), { force: true })),
  );
}

/**
 * Upload de la photo d'un champ image, par le **joueur propriétaire** (session).
 * Écrit `avatars/<gameId>/<playerId>/<champ>.<ext>` et renvoie ce basename ; le
 * client le range dans son état → persisté par l'autosave normal.
 */
export async function uploadCharacterImage(
  token: string,
  fieldId: string,
  formData: FormData,
): Promise<ImageUploadState> {
  const game = await getGameByToken(token);
  if (!game) return { error: "Partie introuvable." };
  const current = await getPlayerSession(game.id);
  if (!current) return { error: "Session expirée." };

  const system = await getSystemById(game.systemId);
  if (!isImageField(system?.config, fieldId)) {
    return { error: "Champ photo invalide." };
  }
  const safeId = safeFieldId(fieldId);
  if (!safeId) return { error: "Champ invalide." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Aucune image sélectionnée." };
  }
  if (file.size > MAX_CHARACTER_IMAGE) {
    return { error: "Image trop volumineuse (max 5 Mo)." };
  }
  const ext = extOf(file.name);
  if (!mimeForImage(ext)) {
    return { error: "Format non supporté (png, jpg, webp, gif)." };
  }

  const dir = avatarsDir(game.id, current.player.id);
  await fs.mkdir(dir, { recursive: true });
  await removeExisting(dir, safeId);
  await fs.writeFile(
    path.join(dir, `${safeId}.${ext}`),
    Buffer.from(await file.arrayBuffer()),
  );

  return { value: `${safeId}.${ext}` };
}

/** Supprime la photo d'un champ (par le joueur propriétaire). */
export async function deleteCharacterImage(
  token: string,
  fieldId: string,
): Promise<{ ok?: boolean; error?: string }> {
  const game = await getGameByToken(token);
  if (!game) return { error: "Partie introuvable." };
  const current = await getPlayerSession(game.id);
  if (!current) return { error: "Session expirée." };

  const safeId = safeFieldId(fieldId);
  if (safeId) await removeExisting(avatarsDir(game.id, current.player.id), safeId);
  return { ok: true };
}
