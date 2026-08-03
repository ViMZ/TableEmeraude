"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { characterSheets } from "@/lib/db/schema";
import {
  getGameByToken,
  getPlayerSession,
  getSystemById,
} from "@/lib/auth/dal";
import { coerceData, parseTemplate } from "@/lib/sheets/resolve";

export type SheetActionState = { error?: string; ok?: boolean };

/**
 * Enregistre la fiche du joueur courant (appel direct depuis l'autosave). Le
 * joueur est **toujours re-dérivé de la session** (jamais d'un id client) et
 * l'update est filtré par gameId+playerId — garantie de cloisonnement. `raw` est
 * l'objet de valeurs, normalisé défensivement contre le gabarit courant.
 */
export async function saveCharacterSheet(
  token: string,
  raw: unknown,
): Promise<SheetActionState> {
  const game = await getGameByToken(token);
  if (!game) return { error: "Lien de partie invalide." };

  const current = await getPlayerSession(game.id);
  if (!current) return { error: "Session expirée. Reconnecte-toi." };

  const system = await getSystemById(game.systemId);
  const template = parseTemplate(system?.config);
  if (!template) return { error: "Le MJ n'a pas encore configuré la fiche." };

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
