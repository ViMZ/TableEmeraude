import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { diceRolls, players } from "@/lib/db/schema";
import type { RollMod } from "@/lib/dice";

/** Une entrée du journal des jets (dénormalisée, prête à afficher). */
export type RollEntry = {
  id: string;
  playerName: string;
  label: string;
  diceType: string;
  result: number;
  /** Condition évaluée (null si aucune) et issue du jet. */
  op: string | null;
  threshold: number | null;
  success: boolean | null;
  /** Modificateurs fondus dans le seuil (null si aucun), pour affichage. */
  mods: RollMod[] | null;
  /** Horodatage en ms epoch (sérialisable au client). */
  at: number;
};

const MAX_ENTRIES = 30;

/** Les derniers jets d'un JDR, du plus récent au plus ancien. */
export function recentRolls(gameId: string): RollEntry[] {
  const rows = db
    .select({
      id: diceRolls.id,
      label: diceRolls.label,
      diceType: diceRolls.diceType,
      result: diceRolls.result,
      op: diceRolls.op,
      threshold: diceRolls.threshold,
      success: diceRolls.success,
      mods: diceRolls.mods,
      at: diceRolls.createdAt,
      playerName: players.name,
    })
    .from(diceRolls)
    .innerJoin(players, eq(diceRolls.playerId, players.id))
    .where(eq(diceRolls.gameId, gameId))
    .orderBy(desc(diceRolls.createdAt))
    .limit(MAX_ENTRIES)
    .all();

  return rows.map((r) => ({
    id: r.id,
    playerName: r.playerName,
    label: r.label,
    diceType: r.diceType,
    result: r.result,
    op: r.op,
    threshold: r.threshold,
    success: r.success,
    mods: r.mods ?? null,
    at: r.at.getTime(),
  }));
}
