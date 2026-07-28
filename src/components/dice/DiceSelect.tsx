"use client";

import { DICE_TYPES, type DiceType } from "@/lib/dice";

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
    <select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : (e.target.value as DiceType))
      }
      aria-label={ariaLabel ?? "Type de dé"}
      className="rounded-md border border-divider bg-base-900 px-2 py-1.5 text-sm text-content-strong outline-none focus:border-blurple"
    >
      <option value="">— dé —</option>
      {DICE_TYPES.map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </select>
  );
}
