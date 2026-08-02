"use client";

import { DICE_TYPES, type DiceType } from "@/lib/dice";
import { Select } from "@/components/ui";

/** Sélecteur de type de dé (« Aucun » + d4…d100). `null` = aucun dé. */
export function DiceSelect({
  value,
  onChange,
  ariaLabel,
}: {
  value: DiceType | null;
  onChange: (dice: DiceType | null) => void;
  ariaLabel?: string;
}) {
  return (
    <Select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : (e.target.value as DiceType))
      }
      aria-label={ariaLabel ?? "Type de dé"}
      className="w-auto px-2 py-1.5 text-sm"
    >
      <option value="">— dé —</option>
      {DICE_TYPES.map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </Select>
  );
}
