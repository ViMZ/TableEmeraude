"use client";

import { COMPARE_OPS, OP_SYMBOL, type CompareOp } from "@/lib/dice";
import { Select } from "@/components/ui";

/** Sélecteur d'opérateur de condition (« — » = aucune condition). */
export function OpSelect({
  value,
  onChange,
}: {
  value: CompareOp | null;
  onChange: (op: CompareOp | null) => void;
}) {
  return (
    <Select
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : (e.target.value as CompareOp))
      }
      aria-label="Condition de réussite"
      className="w-auto px-2 py-1.5 text-sm"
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
