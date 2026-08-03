"use server";

import { getSystemBySlug, getSessionBySlug, requireMj } from "@/lib/auth/dal";
import { recentRolls, type RollEntry } from "@/lib/dice-log";

/** Derniers jets d'une session (côté MJ, auth MJ). */
export async function getRecentRollsMj(
  systemSlug: string,
  sessionSlug: string,
): Promise<RollEntry[]> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return [];
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) return [];
  return recentRolls(session.id);
}
