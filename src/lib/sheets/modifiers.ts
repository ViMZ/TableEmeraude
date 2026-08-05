import type { RollMod } from "@/lib/dice";
import type { ModificateursData, SheetData, SheetTemplate } from "./types";

/**
 * Détail des modificateurs **actifs** par id d'attribut ciblé : modificateurs de
 * base (MJ) non désactivés + modificateurs perso (joueur) actifs, en ignorant
 * ceux sans cible ou de delta nul. `delta` est signé.
 *
 * Source unique partagée par la saisie joueur (`CharacterSheetForm`, calcul de
 * la valeur effective + journalisation des jets) et la consultation MJ en
 * lecture seule (`SheetView`).
 */
export function activeModifiers(
  template: SheetTemplate,
  data: SheetData,
): Record<string, RollMod[]> {
  const out: Record<string, RollMod[]> = {};
  for (const s of template.sections) {
    if (s.kind !== "modificateurs") continue;
    const d = data.sections[s.id] as ModificateursData | undefined;
    const disabled = new Set(d?.disabledBase ?? []);
    const active = [
      ...s.items.filter((m) => !disabled.has(m.id)),
      ...(d?.extra ?? []).filter((m) => m.active !== false),
    ];
    for (const m of active) {
      if (!m.targetAttrId) continue;
      const delta = m.sign === "-" ? -m.value : m.value;
      if (delta === 0) continue;
      (out[m.targetAttrId] ??= []).push({
        name: m.name || "Modificateur",
        delta,
      });
    }
  }
  return out;
}
