/**
 * Types du système de fiches de personnage.
 *
 * Deux structures distinctes :
 * - le **gabarit** (`SheetTemplate`), composé par le MJ, stocké dans
 *   `games.config.sheet` ;
 * - les **valeurs** (`SheetData`), remplies par le joueur, stockées dans
 *   `characterSheets.data`, indexées par l'`id` de section du gabarit.
 *
 * Ce fichier ne contient que des types (utilisable côté client et serveur).
 */

import type { CompareOp, DiceType } from "@/lib/dice";

/** Les sept types de section proposés au MJ. */
export type SectionKind =
  | "attributs"
  | "competences"
  | "aptitudes"
  | "inventaire"
  | "armes"
  | "armures"
  | "jauge";

type SectionBase = { id: string; title: string };

/* --------------------------- Items du gabarit --------------------------- */

/** Attribut : nom + description figés par le MJ ; valeur éditée par le joueur. */
export type AttributItem = {
  id: string;
  name: string;
  description: string;
  defaultValue: number;
  /** Dé par défaut attribué par le MJ (le joueur peut l'override). */
  dice?: DiceType;
  /** Opérateur de condition (le seuil = la valeur de l'attribut). */
  op?: CompareOp;
};

/** Compétence : nom + description figés ; niveau (optionnel) édité par le joueur. */
export type CompetenceItem = {
  id: string;
  name: string;
  description: string;
  dice?: DiceType;
  /** Opérateur de condition (le seuil = le niveau de la compétence). */
  op?: CompareOp;
};

/** Aptitude : nom + effet. Utilisé pour les aptitudes de base (MJ) et perso (joueur). */
export type AptitudeItem = {
  id: string;
  name: string;
  effect: string;
  dice?: DiceType;
  /** Condition : opérateur + seuil fixe (pas de valeur numérique intrinsèque). */
  op?: CompareOp;
  threshold?: number;
};

/* ----------------------------- Sections ----------------------------- */

export type AttributsSection = SectionBase & {
  kind: "attributs";
  items: AttributItem[];
};

export type CompetencesSection = SectionBase & {
  kind: "competences";
  levelEnabled: boolean;
  items: CompetenceItem[];
};

export type AptitudesSection = SectionBase & {
  kind: "aptitudes";
  items: AptitudeItem[];
};

export type InventaireSection = SectionBase & { kind: "inventaire" };
export type ArmesSection = SectionBase & { kind: "armes" };
export type ArmuresSection = SectionBase & { kind: "armures" };

/** Compteur nommé courant/max. Sert pour Points de vie, Points joker, etc. */
export type JaugeSection = SectionBase & {
  kind: "jauge";
  max: number;
  defaultValue: number;
};

export type Section =
  | AttributsSection
  | CompetencesSection
  | AptitudesSection
  | InventaireSection
  | ArmesSection
  | ArmuresSection
  | JaugeSection;

export type SheetTemplate = { version: 1; sections: Section[] };

/* ------------------------- Items alimentés par le joueur ------------------------- */

export type InventaireItem = {
  id: string;
  emoji: string;
  name: string;
  description: string;
  quantity: number;
  dice?: DiceType;
  op?: CompareOp;
  threshold?: number;
};

export type ArmeItem = {
  id: string;
  name: string;
  damage: string;
  description: string;
  dice?: DiceType;
  op?: CompareOp;
  threshold?: number;
};

export type ArmureItem = {
  id: string;
  name: string;
  protection: string;
  description: string;
  dice?: DiceType;
  op?: CompareOp;
  threshold?: number;
};

/* --------------------------- Valeurs joueur --------------------------- */

/**
 * Overrides de dés côté joueur pour les éléments définis par le MJ. La
 * **présence** d'une clé signifie un override : `null` = dé retiré, absent =
 * le joueur hérite du dé du gabarit.
 */
export type DiceOverride = Record<string, DiceType | null>;
export type OpOverride = Record<string, CompareOp | null>;
export type NumOverride = Record<string, number | null>;

export type AttributsData = {
  attrs: Record<string, number>;
  dice?: DiceOverride;
  op?: OpOverride;
};
export type CompetencesData = {
  levels: Record<string, number>;
  dice?: DiceOverride;
  op?: OpOverride;
};
export type AptitudesData = {
  extra: AptitudeItem[];
  baseDice?: DiceOverride;
  baseOp?: OpOverride;
  baseThreshold?: NumOverride;
};
export type InventaireData = { items: InventaireItem[] };
export type ArmesData = { items: ArmeItem[] };
export type ArmuresData = { items: ArmureItem[] };
export type JaugeData = { current: number };

export type SectionData =
  | AttributsData
  | CompetencesData
  | AptitudesData
  | InventaireData
  | ArmesData
  | ArmuresData
  | JaugeData;

export type SheetData = { version: 1; sections: Record<string, SectionData> };
