"use client";

import { COMPARE_OPS, OP_SYMBOL, type CompareOp } from "@/lib/dice";
import { cx, Select } from "@/components/ui";

/** Sélecteur d'opérateur de condition (« — » = aucune condition). */
export function OpSelect({
  value,
  onChange,
  className,
}: {
  value: CompareOp | null;
  onChange: (op: CompareOp | null) => void;
  className?: string;
}) {
  return (
    <Select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : (e.target.value as CompareOp))
      }
      aria-label="Condition de réussite"
      className={cx("w-auto px-2 py-1 text-xs", className)}
    >
      <option value="">— cond. —</option>
      {COMPARE_OPS.map((o) => (
        <option key={o} value={o}>
          {OP_SYMBOL[o]}
        </option>
      ))}
    </Select>
  );
}
