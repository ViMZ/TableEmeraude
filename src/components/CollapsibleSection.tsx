"use client";

import { useState } from "react";
import { panelClass } from "@/components/ui";

/**
 * Carte de section repliable : en-tête cliquable (titre + chevron) qui masque
 * le corps. Ouverte par défaut ; l'état est local (par instance de section).
 * Utilisée par la fiche joueur et la consultation MJ.
 */
export function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={panelClass({ className: "p-4" })}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 text-left"
      >
        <span
          aria-hidden
          className={`text-content-faint transition-transform ${open ? "rotate-90" : ""}`}
        >
          ▸
        </span>
        <h2 className="font-display font-bold text-content-strong">{title}</h2>
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}
