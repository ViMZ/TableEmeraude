import {
  isCompareOp,
  isDiceType,
  type CompareOp,
  type DiceType,
} from "@/lib/dice";
import { LIMITS } from "./constants";
import { templateSchema } from "./schema";
import type {
  AptitudeItem,
  ArmeItem,
  ArmureItem,
  InventaireItem,
  Section,
  SectionData,
  SheetData,
  SheetTemplate,
} from "./types";

/** Gabarit vierge (aucune section). */
export function emptyTemplate(): SheetTemplate {
  return { version: 1, sections: [] };
}

/**
 * Lit le gabarit depuis `games.config` (clé `sheet`). Renvoie `null` si absent
 * ou invalide — le côté MJ retombe alors sur `emptyTemplate()`, le côté joueur
 * affiche « pas encore configuré ».
 */
export function parseTemplate(config: unknown): SheetTemplate | null {
  if (!config || typeof config !== "object") return null;
  const sheet = (config as Record<string, unknown>).sheet;
  const parsed = templateSchema.safeParse(sheet);
  return parsed.success ? parsed.data : null;
}

/* ------------------------------ Utilitaires ------------------------------ */

const uid = () => crypto.randomUUID();

function clampNum(v: unknown, fallback = 0): number {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.max(-LIMITS.numAbs, Math.min(LIMITS.numAbs, v))
    : fallback;
}

function clampRange(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function coerceQty(v: unknown): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : 0;
  return Math.max(0, Math.min(LIMITS.numAbs, n));
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function itemId(v: unknown): string {
  return typeof v === "string" && v.length > 0 && v.length <= 100 ? v : uid();
}

/** Dé d'un item joueur : un `DiceType` valide, ou `undefined` (aucun dé). */
function coerceDice(v: unknown): DiceType | undefined {
  return isDiceType(v) ? v : undefined;
}
function coerceOp(v: unknown): CompareOp | undefined {
  return isCompareOp(v) ? v : undefined;
}
function coerceThreshold(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? clampNum(v) : undefined;
}

/**
 * Override générique (attributs/compétences/aptitudes de base) : ne conserve que
 * les clés du gabarit dont la valeur passe `coerce`, ou vaut `null` (réglage
 * retiré). Présence d'une clé = override ; absence = héritage du gabarit.
 */
function coerceOverrideMap<T>(
  raw: unknown,
  validIds: Set<string>,
  coerce: (v: unknown) => T | undefined,
): Record<string, T | null> | undefined {
  const src = asRecord(raw);
  const out: Record<string, T | null> = {};
  let any = false;
  for (const id of validIds) {
    if (!(id in src)) continue;
    const v = src[id];
    if (v === null) {
      out[id] = null;
      any = true;
    } else {
      const c = coerce(v);
      if (c !== undefined) {
        out[id] = c;
        any = true;
      }
    }
  }
  return any ? out : undefined;
}


function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

function coerceArray<T>(
  raw: unknown,
  map: (o: Record<string, unknown>) => T,
): T[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, LIMITS.maxItemsPerSection)
    .map((o) => map(asRecord(o)));
}

const toAptitude = (o: Record<string, unknown>): AptitudeItem => ({
  id: itemId(o.id),
  name: str(o.name, LIMITS.maxName),
  effect: str(o.effect, LIMITS.maxText),
  dice: coerceDice(o.dice),
  op: coerceOp(o.op),
  threshold: coerceThreshold(o.threshold),
});
const toInventaire = (o: Record<string, unknown>): InventaireItem => ({
  id: itemId(o.id),
  emoji: str(o.emoji, LIMITS.maxEmoji),
  name: str(o.name, LIMITS.maxName),
  description: str(o.description, LIMITS.maxText),
  quantity: coerceQty(o.quantity),
  dice: coerceDice(o.dice),
  op: coerceOp(o.op),
  threshold: coerceThreshold(o.threshold),
});
const toArme = (o: Record<string, unknown>): ArmeItem => ({
  id: itemId(o.id),
  name: str(o.name, LIMITS.maxName),
  damage: str(o.damage, LIMITS.maxName),
  description: str(o.description, LIMITS.maxText),
  dice: coerceDice(o.dice),
  op: coerceOp(o.op),
  threshold: coerceThreshold(o.threshold),
});
const toArmure = (o: Record<string, unknown>): ArmureItem => ({
  id: itemId(o.id),
  name: str(o.name, LIMITS.maxName),
  protection: str(o.protection, LIMITS.maxName),
  description: str(o.description, LIMITS.maxText),
  dice: coerceDice(o.dice),
  op: coerceOp(o.op),
  threshold: coerceThreshold(o.threshold),
});

/* --------------------- Normalisation des valeurs joueur --------------------- */

function coerceSection(section: Section, rawData: unknown): SectionData {
  const rd = asRecord(rawData);
  switch (section.kind) {
    case "attributs": {
      const src = asRecord(rd.attrs);
      const attrs: Record<string, number> = {};
      for (const item of section.items) {
        attrs[item.id] = clampNum(src[item.id], clampNum(item.defaultValue));
      }
      const ids = new Set(section.items.map((i) => i.id));
      const dice = coerceOverrideMap(rd.dice, ids, coerceDice);
      const op = coerceOverrideMap(rd.op, ids, coerceOp);
      return { attrs, ...(dice && { dice }), ...(op && { op }) };
    }
    case "competences": {
      const levels: Record<string, number> = {};
      if (section.levelEnabled) {
        const src = asRecord(rd.levels);
        for (const item of section.items) {
          levels[item.id] = clampNum(src[item.id], 0);
        }
      }
      const ids = new Set(section.items.map((i) => i.id));
      const dice = coerceOverrideMap(rd.dice, ids, coerceDice);
      const op = coerceOverrideMap(rd.op, ids, coerceOp);
      return { levels, ...(dice && { dice }), ...(op && { op }) };
    }
    case "aptitudes": {
      const extra = coerceArray(rd.extra, toAptitude);
      const ids = new Set(section.items.map((i) => i.id));
      const baseDice = coerceOverrideMap(rd.baseDice, ids, coerceDice);
      const baseOp = coerceOverrideMap(rd.baseOp, ids, coerceOp);
      const baseThreshold = coerceOverrideMap(rd.baseThreshold, ids, coerceThreshold);
      return {
        extra,
        ...(baseDice && { baseDice }),
        ...(baseOp && { baseOp }),
        ...(baseThreshold && { baseThreshold }),
      };
    }
    case "inventaire":
      return { items: coerceArray(rd.items, toInventaire) };
    case "armes":
      return { items: coerceArray(rd.items, toArme) };
    case "armures":
      return { items: coerceArray(rd.items, toArmure) };
    case "jauge": {
      const max = Math.max(0, clampNum(section.max));
      const current = clampNum(rd.current, clampNum(section.defaultValue));
      return { current: clampRange(current, 0, max) };
    }
  }
}

/**
 * Construit des valeurs joueur propres à partir d'un `raw` quelconque (données
 * stockées OU soumises par le client), en ne gardant que ce qui correspond au
 * gabarit courant : items défaut injectés, données orphelines ignorées, nombres
 * bornés, textes tronqués. C'est la frontière de validation des données joueur.
 */
export function coerceData(template: SheetTemplate, raw: unknown): SheetData {
  const rawSections = asRecord(asRecord(raw).sections);
  const sections: Record<string, SectionData> = {};
  for (const section of template.sections) {
    sections[section.id] = coerceSection(section, rawSections[section.id]);
  }
  return { version: 1, sections };
}
