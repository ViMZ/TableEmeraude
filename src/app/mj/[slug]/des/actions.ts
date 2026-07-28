"use server";

import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { recentRolls, type RollEntry } from "@/lib/dice-log";

/** Derniers jets du JDR (côté MJ, auth MJ). */
export async function getRecentRollsMj(slug: string): Promise<RollEntry[]> {
  await requireMj();
  const game = await getGameBySlug(slug);
  if (!game) return [];
  return recentRolls(game.id);
}
