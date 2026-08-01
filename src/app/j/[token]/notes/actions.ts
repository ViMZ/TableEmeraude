"use server";

import { getGameByToken, getPlayerSession } from "@/lib/auth/dal";
import {
  createNote,
  deleteNote,
  updateNote,
  type NoteView,
} from "@/lib/notes/store";

/**
 * Résout (gameId, playerId) depuis le jeton d'invitation + la session joueur.
 * Le `playerId` (owner des notes) est TOUJOURS re-dérivé de la session.
 */
async function playerScope(
  token: string,
): Promise<{ gameId: string; owner: string } | null> {
  const game = await getGameByToken(token);
  if (!game) return null;
  const current = await getPlayerSession(game.id);
  if (!current) return null;
  return { gameId: game.id, owner: current.player.id };
}

export async function createPlayerNote(token: string): Promise<NoteView | null> {
  const scope = await playerScope(token);
  if (!scope) return null;
  return createNote(scope.gameId, scope.owner);
}

export async function updatePlayerNote(
  token: string,
  id: string,
  patch: { title?: string; content?: string },
): Promise<{ ok?: boolean; error?: string }> {
  const scope = await playerScope(token);
  if (!scope) return { error: "Session expirée." };
  return updateNote(scope.gameId, scope.owner, id, patch)
    ? { ok: true }
    : { error: "Note introuvable." };
}

export async function deletePlayerNote(
  token: string,
  id: string,
): Promise<{ ok?: boolean; error?: string }> {
  const scope = await playerScope(token);
  if (!scope) return { error: "Session expirée." };
  return deleteNote(scope.gameId, scope.owner, id)
    ? { ok: true }
    : { error: "Note introuvable." };
}
