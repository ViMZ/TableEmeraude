"use server";

import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { diceRolls } from "@/lib/db/schema";
import { getGameByToken, getPlayerSession } from "@/lib/auth/dal";
import {
  DICE_SIDES,
  evaluate,
  isCompareOp,
  isDiceType,
  type RollMod,
} from "@/lib/dice";
import { recentRolls, type RollEntry } from "@/lib/dice-log";
import { newId } from "@/lib/ids";

/**
 * Assainit le détail de modificateurs fourni par le client (purement descriptif,
 * affiché dans le journal) : liste bornée, noms tronqués, deltas entiers finis,
 * deltas nuls écartés. Renvoie `null` s'il n'en reste aucun.
 */
function sanitizeMods(raw: unknown): RollMod[] | null {
  if (!Array.isArray(raw)) return null;
  const out: RollMod[] = [];
  for (const r of raw.slice(0, 20)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const delta =
      typeof o.delta === "number" && Number.isFinite(o.delta)
        ? Math.trunc(o.delta)
        : 0;
    if (delta === 0) continue;
    const name = typeof o.name === "string" ? o.name.slice(0, 40) : "";
    out.push({ name: name || "Modificateur", delta });
  }
  return out.length ? out : null;
}

/**
 * Lance un dé pour le joueur courant. Le joueur est dérivé de la session
 * (jamais du client) et le résultat est généré côté serveur (anti-triche).
 * Si une condition (`op` + `threshold`) est fournie, l'issue (réussite/échec)
 * est calculée et enregistrée.
 */
export async function rollDice(
  token: string,
  label: string,
  diceType: string,
  op?: string | null,
  threshold?: number | null,
  mods?: RollMod[] | null,
): Promise<{
  result: number;
  success: boolean | null;
  mods: RollMod[] | null;
} | null> {
  const game = await getGameByToken(token);
  if (!game) return null;

  const current = await getPlayerSession(game.id);
  if (!current) return null;

  if (!isDiceType(diceType)) return null;
  const clean = String(label).slice(0, 80);
  const result = randomInt(1, DICE_SIDES[diceType] + 1);

  const hasCondition = isCompareOp(op) && typeof threshold === "number";
  const success = hasCondition ? evaluate(op, result, threshold) : null;
  const cleanMods = sanitizeMods(mods);

  db.insert(diceRolls)
    .values({
      id: newId(),
      gameId: game.id,
      playerId: current.player.id,
      label: clean,
      diceType,
      result,
      op: hasCondition ? op : null,
      threshold: hasCondition ? threshold : null,
      success,
      mods: cleanMods,
    })
    .run();

  return { result, success, mods: cleanMods };
}

/** Derniers jets du JDR (côté joueur, auth par session). */
export async function getRecentRolls(token: string): Promise<RollEntry[]> {
  const game = await getGameByToken(token);
  if (!game) return [];
  const current = await getPlayerSession(game.id);
  if (!current) return [];
  return recentRolls(game.id);
}
