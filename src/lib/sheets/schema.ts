import { z } from "zod";
import { COMPARE_OPS, DICE_TYPES } from "@/lib/dice";
import { LIMITS } from "./constants";

/**
 * Validation Zod du **gabarit** (config MJ). Les valeurs joueur, elles, sont
 * normalisées de façon défensive par `coerceData` (voir `resolve.ts`) car elles
 * dépendent du gabarit courant.
 */

const id = z.string().min(1).max(100);
const name = z.string().max(LIMITS.maxName);
const text = z.string().max(LIMITS.maxText);
const num = z.number().finite().min(-LIMITS.numAbs).max(LIMITS.numAbs);
const dice = z.enum(DICE_TYPES).optional();
const op = z.enum(COMPARE_OPS).optional();

const attributItem = z.object({
  id,
  name,
  description: text,
  defaultValue: num,
  dice,
  op,
});
const aptitudeItem = z.object({
  id,
  name,
  effect: text,
  dice,
  op,
  threshold: num.optional(),
});
const modificateurItem = z.object({
  id,
  name,
  value: num,
  sign: z.enum(["+", "-"]),
  targetAttrId: z.string().max(100),
  active: z.boolean().optional(),
});
const jaugeItem = z.object({
  id,
  name,
  emoji: z.string().max(LIMITS.maxEmoji),
  max: num,
  defaultValue: num,
});
const infoField = z.object({
  id,
  label: name,
  type: z.enum(["text", "longtext", "select", "multiselect", "image"]),
  options: z.array(name).max(LIMITS.maxItemsPerSection).optional(),
});

const items = <T extends z.ZodTypeAny>(item: T) =>
  z.array(item).max(LIMITS.maxItemsPerSection);

const section = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("informations"), id, title: name, items: items(infoField) }),
  z.object({ kind: z.literal("attributs"), id, title: name, items: items(attributItem) }),
  z.object({ kind: z.literal("aptitudes"), id, title: name, items: items(aptitudeItem) }),
  z.object({
    kind: z.literal("modificateurs"),
    id,
    title: name,
    items: items(modificateurItem),
  }),
  z.object({ kind: z.literal("inventaire"), id, title: name }),
  z.object({ kind: z.literal("armes"), id, title: name }),
  z.object({ kind: z.literal("armures"), id, title: name }),
  z.object({ kind: z.literal("jauge"), id, title: name, items: items(jaugeItem) }),
]);

export const templateSchema = z.object({
  version: z.literal(1),
  sections: z.array(section).max(LIMITS.maxSections),
});
