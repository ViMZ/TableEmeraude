"use server";

import { getSystemBySlug, getSessionBySlug, requireMj } from "@/lib/auth/dal";
import {
  createNote,
  deleteNote,
  updateNote,
  type NoteView,
} from "@/lib/notes/store";

/** Résout l'id de session après avoir exigé une session MJ. `owner` MJ = 'mj'. */
async function mjSessionId(
  systemSlug: string,
  sessionSlug: string,
): Promise<string | null> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return null;
  const session = await getSessionBySlug(system.id, sessionSlug);
  return session?.id ?? null;
}

export async function createMjNote(
  systemSlug: string,
  sessionSlug: string,
): Promise<NoteView | null> {
  const gameId = await mjSessionId(systemSlug, sessionSlug);
  if (!gameId) return null;
  return createNote(gameId, "mj");
}

export async function updateMjNote(
  systemSlug: string,
  sessionSlug: string,
  id: string,
  patch: { title?: string; content?: string },
): Promise<{ ok?: boolean; error?: string }> {
  const gameId = await mjSessionId(systemSlug, sessionSlug);
  if (!gameId) return { error: "Session expirée." };
  return updateNote(gameId, "mj", id, patch)
    ? { ok: true }
    : { error: "Note introuvable." };
}

export async function deleteMjNote(
  systemSlug: string,
  sessionSlug: string,
  id: string,
): Promise<{ ok?: boolean; error?: string }> {
  const gameId = await mjSessionId(systemSlug, sessionSlug);
  if (!gameId) return { error: "Session expirée." };
  return deleteNote(gameId, "mj", id)
    ? { ok: true }
    : { error: "Note introuvable." };
}
