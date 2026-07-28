"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { characterSheets } from "@/lib/db/schema";
import { getGameByToken, getPlayerSession } from "@/lib/auth/dal";
import { coerceData, parseTemplate } from "@/lib/sheets/resolve";

export type SheetActionState = { error?: string; ok?: boolean };

/**
 * Enregistre la fiche du joueur courant. Le joueur est **toujours re-dérivé de
 * la session** (jamais d'un id client) et l'update est filtré par gameId+playerId
 * — garantie de cloisonnement.
 */
export async function saveCharacterSheet(
  _prev: SheetActionState,
  formData: FormData,
): Promise<SheetActionState> {
  const token = String(formData.get("token") ?? "");
  const game = await getGameByToken(token);
  if (!game) return { error: "Lien de partie invalide." };

  const current = await getPlayerSession(game.id);
  if (!current) return { error: "Session expirée. Reconnecte-toi." };

  const template = parseTemplate(game.config);
  if (!template) return { error: "Le MJ n'a pas encore configuré la fiche." };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("data") ?? ""));
  } catch {
    return { error: "Données illisibles." };
  }

  // Normalisation défensive contre le gabarit courant.
  const data = coerceData(template, raw);

  db.update(characterSheets)
    .set({ data, updatedAt: new Date() })
    .where(
      and(
        eq(characterSheets.playerId, current.player.id),
        eq(characterSheets.gameId, game.id),
      ),
    )
    .run();

  return { ok: true };
}
