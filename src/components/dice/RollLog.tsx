"use client";

import { useEffect, useState } from "react";
import { OP_SYMBOL, isCompareOp, type RollMod } from "@/lib/dice";
import type { RollEntry } from "@/lib/dice-log";
import { Panel } from "@/components/ui";

/** « +5 Épéiste, −2 Blessure » — détail lisible des modificateurs appliqués. */
function formatMods(mods: RollMod[]): string {
  return mods
    .map((m) => `${m.delta >= 0 ? "+" : "−"}${Math.abs(m.delta)} ${m.name}`)
    .join(", ");
}

/**
 * Journal des jets, rafraîchi par polling (le projet n'a pas de websockets).
 * `load` est une server action bindée renvoyant les derniers jets du JDR.
 */
export function RollLog({
  load,
  intervalMs = 5000,
}: {
  load: () => Promise<RollEntry[]>;
  intervalMs?: number;
}) {
  const [rolls, setRolls] = useState<RollEntry[]>([]);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const r = await load();
        if (alive) setRolls(r);
      } catch {
        /* on ignore les erreurs de polling */
      }
    };
    tick();
    const h = setInterval(tick, intervalMs);
    return () => {
      alive = false;
      clearInterval(h);
    };
  }, [load, intervalMs]);

  return (
    <Panel className="p-4">
      <h2 className="mb-3 font-display font-bold text-content-strong">
        🎲 Journal des jets
      </h2>
      {rolls.length === 0 ? (
        <p className="text-sm text-content-faint">Aucun jet pour l&apos;instant.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {rolls.map((r) => {
            const color =
              r.success === true
                ? "text-green"
                : r.success === false
                  ? "text-red"
                  : "text-content-strong";
            return (
              <li
                key={r.id}
                className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm"
              >
                <span className="tabular-nums text-content-faint">
                  {new Date(r.at).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="font-semibold text-content-strong">
                  {r.playerName}
                </span>
                <span className="min-w-0 flex-1 truncate text-content-muted">
                  {r.label} ({r.diceType})
                </span>
                {r.mods && r.mods.length > 0 && (
                  <span
                    className="text-xs text-content-faint"
                    title="Modificateurs fondus dans le seuil"
                  >
                    (dont {formatMods(r.mods)})
                  </span>
                )}
                {r.op && isCompareOp(r.op) && (
                  <span className="tabular-nums text-xs text-content-faint">
                    {OP_SYMBOL[r.op]} {r.threshold}
                  </span>
                )}
                <span className={`font-bold tabular-nums ${color}`}>
                  {r.result}
                </span>
                {r.success != null && (
                  <span className={color}>{r.success ? "✓" : "✗"}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
