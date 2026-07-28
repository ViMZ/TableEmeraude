"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { templateSchema } from "@/lib/sheets/schema";

export type TemplateActionState = { error?: string; ok?: boolean };

/** Enregistre le gabarit de fiche du JDR dans `games.config.sheet`. */
export async function saveSheetTemplate(
  _prev: TemplateActionState,
  formData: FormData,
): Promise<TemplateActionState> {
  await requireMj();

  const slug = String(formData.get("slug") ?? "");
  const game = await getGameBySlug(slug);
  if (!game) return { error: "JDR introuvable." };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("template") ?? ""));
  } catch {
    return { error: "Données du gabarit illisibles." };
  }

  const parsed = templateSchema.safeParse(raw);
  if (!parsed.success) return { error: "Gabarit invalide." };

  // On préserve les autres clés éventuelles de `config`.
  db.update(games)
    .set({ config: { ...game.config, sheet: parsed.data } })
    .where(eq(games.id, game.id))
    .run();

  return { ok: true };
}
