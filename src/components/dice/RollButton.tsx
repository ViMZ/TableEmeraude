"use client";

import { useState, useTransition } from "react";
import type { DiceType } from "@/lib/dice";
import { Button } from "@/components/ui";
import { useDiceTray } from "./DiceTray";

type RollResult = { result: number; success: boolean | null };

/**
 * Bouton de lancer. `onRoll` (server action bindée) effectue le tirage côté
 * serveur et renvoie le résultat + l'issue, affichés (et colorés) à côté du
 * bouton. L'espace du résultat est réservé pour éviter tout décalage.
 */
export function RollButton({
  dice,
  onRoll,
}: {
  dice: DiceType;
  onRoll: () => Promise<RollResult | null>;
}) {
  const [pending, startTransition] = useTransition();
  const [last, setLast] = useState<RollResult | null>(null);
  const { throwDie } = useDiceTray();

  const color =
    last?.success === true
      ? "text-green"
      : last?.success === false
        ? "text-red"
        : "text-content-strong";

  return (
    <span className="inline-flex items-center gap-2">
      <Button
        variant="primary"
        size="md"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await onRoll();
            if (r) {
              setLast(r);
              throwDie(dice, r.result, r.success); // matérialisation sur le tapis
            }
          })
        }
        title={`Lancer ${dice}`}
        className="min-w-[6rem]"
      >
        🎲 Lancer {dice}
      </Button>
      <span
        className={`inline-block min-w-[2.5rem] text-lg font-bold tabular-nums ${color}`}
      >
        {last ? `= ${last.result}` : ""}
      </span>
    </span>
  );
}
