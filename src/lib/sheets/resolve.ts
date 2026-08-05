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
  InfoValue,
  InventaireItem,
  ModificateurItem,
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
  const parsed = templateSchema.safeParse(migrateLegacyJauges(sheet));
  return parsed.success ? parsed.data : null;
}

/**
 * Migre les sections « jauge » d'avant le passage au multi-jauges : la forme
 * historique était `{ kind, id, title, max, defaultValue }` (une seule jauge
 * portée par la section). On la convertit en `{ …, items: [ { … } ] }` où la
 * jauge unique reprend le titre de la section comme nom. Non destructif : toute
 * autre forme est laissée telle quelle et validée par le schéma.
 */
function migrateLegacyJauges(sheet: unknown): unknown {
  if (!sheet || typeof sheet !== "object") return sheet;
  const s = sheet as Record<string, unknown>;
  if (!Array.isArray(s.sections)) return sheet;
  const sections = s.sections.map((sec) => {
    const o = asRecord(sec);
    if (o.kind !== "jauge" || Array.isArray(o.items)) return sec;
    return {
      kind: "jauge",
      id: o.id,
      title: o.title,
      items: [
        {
          id: `${typeof o.id === "string" ? o.id : uid()}:1`,
          name: str(o.title, LIMITS.maxName) || "Jauge",
          emoji: "",
          max: clampNum(o.max),
          defaultValue: clampNum(o.defaultValue),
        },
      ],
    };
  });
  return { ...s, sections };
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
const toModificateur = (o: Record<string, unknown>): ModificateurItem => ({
  id: itemId(o.id),
  name: str(o.name, LIMITS.maxName),
  value: Math.abs(clampNum(o.value)),
  sign: o.sign === "-" ? "-" : "+",
  targetAttrId:
    typeof o.targetAttrId === "string" ? o.targetAttrId.slice(0, 100) : "",
  active: typeof o.active === "boolean" ? o.active : undefined,
});

/* --------------------- Normalisation des valeurs joueur --------------------- */

function coerceSection(section: Section, rawData: unknown): SectionData {
  const rd = asRecord(rawData);
  switch (section.kind) {
    case "informations": {
      const src = asRecord(rd.values);
      const values: Record<string, InfoValue> = {};
      for (const f of section.items) {
        const raw = src[f.id];
        if (f.type === "multiselect") {
          const opts = new Set(f.options ?? []);
          values[f.id] = Array.isArray(raw)
            ? raw.filter(
                (v): v is string => typeof v === "string" && opts.has(v),
              )
            : [];
        } else if (f.type === "select") {
          const opts = new Set(f.options ?? []);
          values[f.id] = typeof raw === "string" && opts.has(raw) ? raw : "";
        } else if (f.type === "image") {
          // Basename `nom.ext` géré par le serveur (pas de `..` ni de `/`).
          values[f.id] =
            typeof raw === "string" && /^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/.test(raw)
              ? raw
              : "";
        } else {
          const max =
            f.type === "longtext" ? LIMITS.maxLongText : LIMITS.maxText;
          values[f.id] = typeof raw === "string" ? raw.slice(0, max) : "";
        }
      }
      return { values };
    }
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
    case "modificateurs": {
      const extra = coerceArray(rd.extra, toModificateur);
      const baseIds = new Set(section.items.map((i) => i.id));
      const rawDisabled = Array.isArray(rd.disabledBase) ? rd.disabledBase : [];
      const disabledBase = rawDisabled.filter(
        (x): x is string => typeof x === "string" && baseIds.has(x),
      );
      return disabledBase.length ? { extra, disabledBase } : { extra };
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
      // Compat : l'ancien format stockait `current` comme un nombre unique ;
      // on le rattache à la première jauge migrée.
      const legacy =
        typeof rd.current === "number" ? clampNum(rd.current) : undefined;
      const srcCurrent = asRecord(rd.current);
      const srcMax = asRecord(rd.max);
      const current: Record<string, number> = {};
      const max: Record<string, number> = {};
      let anyMax = false;
      section.items.forEach((g, idx) => {
        // Max effectif : override joueur si présent, sinon max du gabarit.
        const tplMax = Math.max(0, clampNum(g.max));
        let effMax = tplMax;
        if (g.id in srcMax) {
          effMax = Math.max(0, clampNum(srcMax[g.id], tplMax));
          max[g.id] = effMax;
          anyMax = true;
        }
        const raw =
          g.id in srcCurrent ? srcCurrent[g.id] : idx === 0 ? legacy : undefined;
        const val = clampNum(raw, clampNum(g.defaultValue));
        current[g.id] = clampRange(val, 0, effMax);
      });
      return anyMax ? { current, max } : { current };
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
