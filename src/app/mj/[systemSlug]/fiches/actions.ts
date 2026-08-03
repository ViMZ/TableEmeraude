"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { systems } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { templateSchema } from "@/lib/sheets/schema";

export type TemplateActionState = { error?: string; ok?: boolean };

/** Enregistre le gabarit de fiche du système dans `systems.config.sheet`. */
export async function saveSheetTemplate(
  _prev: TemplateActionState,
  formData: FormData,
): Promise<TemplateActionState> {
  await requireMj();

  const systemSlug = String(formData.get("systemSlug") ?? "");
  const system = await getSystemBySlug(systemSlug);
  if (!system) return { error: "Système introuvable." };

  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("template") ?? ""));
  } catch {
    return { error: "Données du gabarit illisibles." };
  }

  const parsed = templateSchema.safeParse(raw);
  if (!parsed.success) return { error: "Gabarit invalide." };

  // On préserve les autres clés éventuelles de `config`.
  db.update(systems)
    .set({ config: { ...system.config, sheet: parsed.data } })
    .where(eq(systems.id, system.id))
    .run();

  revalidatePath(`/mj/${systemSlug}/fiches`);
  return { ok: true };
}
