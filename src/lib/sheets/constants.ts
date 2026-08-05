import type { SectionKind } from "./types";

/**
 * Métadonnées d'affichage des types de section, dans l'ordre proposé au MJ
 * dans le menu « Ajouter une section ». Client-safe (données statiques).
 */
export const SECTION_KINDS: {
  kind: SectionKind;
  label: string;
  emoji: string;
  desc: string;
}[] = [
  {
    kind: "informations",
    label: "Informations",
    emoji: "📋",
    desc: "Champs libres (texte, paragraphe, choix) : identité, description, histoire.",
  },
  {
    kind: "attributs",
    label: "Attributs",
    emoji: "💪",
    desc: "Lignes figées ; le joueur n'édite que la valeur.",
  },
  {
    kind: "aptitudes",
    label: "Compétences",
    emoji: "🎯",
    desc: "Jets nommés (nom + effet) ; le joueur ajoute les siennes.",
  },
  {
    kind: "modificateurs",
    label: "Modificateurs",
    emoji: "➕",
    desc: "Altèrent la valeur cible d'un attribut (±). Aucun jet.",
  },
  {
    kind: "inventaire",
    label: "Inventaire",
    emoji: "🎒",
    desc: "Objets alimentés par le joueur (nom, description, quantité).",
  },
  {
    kind: "armes",
    label: "Armes",
    emoji: "⚔️",
    desc: "Armes du joueur (nom, dégâts, description).",
  },
  {
    kind: "armures",
    label: "Armures",
    emoji: "🛡️",
    desc: "Armures du joueur (nom, protection, description).",
  },
  {
    kind: "jauge",
    label: "Jauges",
    emoji: "❤️",
    desc: "Compteurs courant/max (Points de vie, Points joker…), avec emoji.",
  },
];

export const KIND_LABEL: Record<SectionKind, string> = Object.fromEntries(
  SECTION_KINDS.map((k) => [k.kind, k.label]),
) as Record<SectionKind, string>;

/** Bornes défensives partagées (validation gabarit + valeurs joueur). */
export const LIMITS = {
  maxSections: 40,
  maxItemsPerSection: 100,
  maxName: 80,
  maxText: 500,
  /** Texte long (paragraphe Informations : histoire, personnalité…). */
  maxLongText: 5000,
  /** Emoji d'objet : quelques caractères (emojis composés/ZWJ possibles). */
  maxEmoji: 16,
  /** Valeur numérique bornée à ±1 000 000, entière. */
  numAbs: 1_000_000,
} as const;
