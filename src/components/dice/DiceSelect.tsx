"use client";

import { DICE_TYPES, type DiceType } from "@/lib/dice";
import { cx, Select } from "@/components/ui";

/** Sélecteur de type de dé (« Aucun » + d4…d100). `null` = aucun dé. */
export function DiceSelect({
  value,
  onChange,
  ariaLabel,
  className,
}: {
  value: DiceType | null;
  onChange: (dice: DiceType | null) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <Select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : (e.target.value as DiceType))
      }
      aria-label={ariaLabel ?? "Type de dé"}
      className={cx("w-auto px-2 py-1 text-xs", className)}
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
