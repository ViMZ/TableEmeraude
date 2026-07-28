"use server";

import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { diceRolls } from "@/lib/db/schema";
import { getGameByToken, getPlayerSession } from "@/lib/auth/dal";
import { DICE_SIDES, evaluate, isCompareOp, isDiceType } from "@/lib/dice";
import { recentRolls, type RollEntry } from "@/lib/dice-log";
import { newId } from "@/lib/ids";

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
): Promise<{ result: number; success: boolean | null } | null> {
  const game = await getGameByToken(token);
  if (!game) return null;

  const current = await getPlayerSession(game.id);
  if (!current) return null;

  if (!isDiceType(diceType)) return null;
  const clean = String(label).slice(0, 80);
  const result = randomInt(1, DICE_SIDES[diceType] + 1);

  const hasCondition = isCompareOp(op) && typeof threshold === "number";
  const success = hasCondition ? evaluate(op, result, threshold) : null;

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
    })
    .run();

  return { result, success };
}

/** Derniers jets du JDR (côté joueur, auth par session). */
export async function getRecentRolls(token: string): Promise<RollEntry[]> {
  const game = await getGameByToken(token);
  if (!game) return [];
  const current = await getPlayerSession(game.id);
  if (!current) return [];
  return recentRolls(game.id);
}
