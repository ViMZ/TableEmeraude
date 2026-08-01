"use server";

import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import {
  createNote,
  deleteNote,
  updateNote,
  type NoteView,
} from "@/lib/notes/store";

/** Résout le JDR après avoir exigé une session MJ. `owner` des notes MJ = 'mj'. */
async function mjGameId(slug: string): Promise<string | null> {
  await requireMj();
  const game = await getGameBySlug(slug);
  return game?.id ?? null;
}

export async function createMjNote(slug: string): Promise<NoteView | null> {
  const gameId = await mjGameId(slug);
  if (!gameId) return null;
  return createNote(gameId, "mj");
}

export async function updateMjNote(
  slug: string,
  id: string,
  patch: { title?: string; content?: string },
): Promise<{ ok?: boolean; error?: string }> {
  const gameId = await mjGameId(slug);
  if (!gameId) return { error: "Session expirée." };
  return updateNote(gameId, "mj", id, patch)
    ? { ok: true }
    : { error: "Note introuvable." };
}

export async function deleteMjNote(
  slug: string,
  id: string,
): Promise<{ ok?: boolean; error?: string }> {
  const gameId = await mjGameId(slug);
  if (!gameId) return { error: "Session expirée." };
  return deleteNote(gameId, "mj", id) ? { ok: true } : { error: "Note introuvable." };
}
