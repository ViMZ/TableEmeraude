/**
 * Types de dés de JDR. Utilisé côté client (sélecteurs, affichage) et serveur
 * (tirage). Ce fichier ne contient que des constantes — pas de `server-only`.
 */

export const DICE_TYPES = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"] as const;

export type DiceType = (typeof DICE_TYPES)[number];

/** Nombre de faces par type de dé. */
export const DICE_SIDES: Record<DiceType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
  d100: 100,
};

/** Garde de type : `v` est-il un `DiceType` connu ? */
export function isDiceType(v: unknown): v is DiceType {
  return (
    typeof v === "string" && (DICE_TYPES as readonly string[]).includes(v)
  );
}

/* ----------------------------- Conditions ----------------------------- */

/** Opérateurs de comparaison entre le résultat du dé et le seuil. */
export const COMPARE_OPS = ["lt", "lte", "eq", "gte", "gt", "neq"] as const;

export type CompareOp = (typeof COMPARE_OPS)[number];

/** Symbole d'affichage de chaque opérateur. */
export const OP_SYMBOL: Record<CompareOp, string> = {
  lt: "<",
  lte: "≤",
  eq: "=",
  gte: "≥",
  gt: ">",
  neq: "≠",
};

export function isCompareOp(v: unknown): v is CompareOp {
  return (
    typeof v === "string" && (COMPARE_OPS as readonly string[]).includes(v)
  );
}

/* ---------------------------- Modificateurs ---------------------------- */

/**
 * Détail d'un modificateur appliqué à un jet (attribut), journalisé pour être
 * affiché dans le journal des jets. `delta` est signé (déjà +/−). Purement
 * descriptif : les modificateurs sont fondus dans le seuil effectif, ce détail
 * ne fait qu'expliquer d'où vient ce seuil.
 */
export type RollMod = { name: string; delta: number };

/** Le jet est-il une réussite ? Compare `result` au `threshold` via `op`. */
export function evaluate(
  op: CompareOp,
  result: number,
  threshold: number,
): boolean {
  switch (op) {
    case "lt":
      return result < threshold;
    case "lte":
      return result <= threshold;
    case "eq":
      return result === threshold;
    case "gte":
      return result >= threshold;
    case "gt":
      return result > threshold;
    case "neq":
      return result !== threshold;
  }
}

/**
 * Valeur effective pour un élément défini par le MJ : l'override joueur prime
 * (y compris `null` = retiré) ; sinon la valeur du gabarit. `null` = aucune.
 */
export function resolveOverride<T>(
  base: T | undefined,
  override: T | null | undefined,
): T | null {
  if (override !== undefined) return override;
  return base ?? null;
}
