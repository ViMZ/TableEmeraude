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
 *
 * NB : le kind `aptitudes` est affiché « Compétences » (section à jets). Les
 * « Modificateurs » (kind `modificateurs`) altèrent la valeur cible des jets
 * d'attributs, sans jet propre.
 */

import type { CompareOp, DiceType } from "@/lib/dice";

/** Types de section proposés au MJ. */
export type SectionKind =
  | "informations"
  | "attributs"
  | "aptitudes"
  | "modificateurs"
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
  /** Opérateur de condition (seuil = valeur de l'attribut + modificateurs). */
  op?: CompareOp;
};

/**
 * Compétence (kind `aptitudes`) : nom + effet, avec jet + condition. Utilisé
 * pour les compétences de base (MJ) et perso (joueur).
 */
export type AptitudeItem = {
  id: string;
  name: string;
  effect: string;
  dice?: DiceType;
  /** Condition : opérateur + seuil fixe (pas de valeur numérique intrinsèque). */
  op?: CompareOp;
  threshold?: number;
};

/** Modificateur : altère (±valeur) un attribut ciblé. Aucun jet. */
export type ModificateurItem = {
  id: string;
  name: string;
  value: number;
  sign: "+" | "-";
  /** Id de l'attribut ciblé ("" si non défini). */
  targetAttrId: string;
  /** Actif ? (défaut `true` si absent). Toggle joueur pour ses modificateurs. */
  active?: boolean;
};

/**
 * Champ de la section « Informations » (identité/description du personnage),
 * défini par le MJ : un titre + un type de saisie. Les `options` ne servent
 * qu'aux types à choix.
 */
export type InfoFieldType =
  | "text"
  | "longtext"
  | "select"
  | "multiselect"
  | "image";

export type InfoField = {
  id: string;
  label: string;
  type: InfoFieldType;
  /** Options proposées (types `select`/`multiselect`). */
  options?: string[];
};

/* ----------------------------- Sections ----------------------------- */

/** Section « Informations » : champs libres composés par le MJ. */
export type InformationsSection = SectionBase & {
  kind: "informations";
  items: InfoField[];
};

export type AttributsSection = SectionBase & {
  kind: "attributs";
  items: AttributItem[];
};

/** Section « Compétences » (jets). */
export type AptitudesSection = SectionBase & {
  kind: "aptitudes";
  items: AptitudeItem[];
};

/** Section « Modificateurs » (altère les attributs). */
export type ModificateursSection = SectionBase & {
  kind: "modificateurs";
  items: ModificateurItem[];
};

export type InventaireSection = SectionBase & { kind: "inventaire" };
export type ArmesSection = SectionBase & { kind: "armes" };
export type ArmuresSection = SectionBase & { kind: "armures" };

/** Une jauge : compteur nommé courant/max, avec emoji (Points de vie, etc.). */
export type JaugeItem = {
  id: string;
  name: string;
  emoji: string;
  max: number;
  defaultValue: number;
};

/** Section « Jauges » : le MJ empile autant de jauges qu'il veut. */
export type JaugesSection = SectionBase & {
  kind: "jauge";
  items: JaugeItem[];
};

export type Section =
  | InformationsSection
  | AttributsSection
  | AptitudesSection
  | ModificateursSection
  | InventaireSection
  | ArmesSection
  | ArmuresSection
  | JaugesSection;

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
 * Overrides côté joueur pour les éléments définis par le MJ. La **présence**
 * d'une clé signifie un override : `null` = retiré, absent = héritage du gabarit.
 */
export type DiceOverride = Record<string, DiceType | null>;
export type OpOverride = Record<string, CompareOp | null>;
export type NumOverride = Record<string, number | null>;

export type AttributsData = {
  attrs: Record<string, number>;
  dice?: DiceOverride;
  op?: OpOverride;
};
export type AptitudesData = {
  extra: AptitudeItem[];
  baseDice?: DiceOverride;
  baseOp?: OpOverride;
  baseThreshold?: NumOverride;
};
export type ModificateursData = {
  extra: ModificateurItem[];
  /** Ids des modificateurs de base (MJ) désactivés par le joueur. */
  disabledBase?: string[];
};
export type InventaireData = { items: InventaireItem[] };
export type ArmesData = { items: ArmeItem[] };
export type ArmuresData = { items: ArmureItem[] };
/**
 * Données joueur des jauges, indexées par l'id de l'item de gabarit :
 * - `current` = valeur courante de chaque jauge ;
 * - `max` = surcharge joueur du maximum (présence = override du max du gabarit,
 *   absence = héritage du max défini par le MJ).
 */
export type JaugeData = {
  current: Record<string, number>;
  max?: Record<string, number>;
};

/**
 * Valeur d'un champ Informations : `string` (text/longtext/select) ou
 * `string[]` (multiselect).
 */
export type InfoValue = string | string[];
/** Valeurs joueur de la section Informations, indexées par id de champ. */
export type InformationsData = { values: Record<string, InfoValue> };

export type SectionData =
  | InformationsData
  | AttributsData
  | AptitudesData
  | ModificateursData
  | InventaireData
  | ArmesData
  | ArmuresData
  | JaugeData;

export type SheetData = { version: 1; sections: Record<string, SectionData> };
