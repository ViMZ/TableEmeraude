"use client";

import { useEffect, useRef, useState } from "react";

/** Sélection d'emojis pertinents pour fiches de JDR (inventaire, jauges…). */
const EMOJIS = [
  "⚔️", "🗡️", "🏹", "🪓", "🔨", "🔪", "🪃", "🔱",
  "🛡️", "🥾", "🧤", "👑", "🎩", "🧥", "👢", "💍",
  "🧪", "💊", "🍖", "🍞", "🍎", "🍺", "🧀", "🍄",
  "🔮", "🕯️", "📜", "🧿", "🪄", "✨", "⚗️", "📿",
  "💰", "🪙", "💎", "💚", "🏆", "🗝️", "🔑", "👝",
  "🎒", "🧰", "⛏️", "🧭", "🗺️", "🔦", "🎲", "💀",
  "❤️", "🩸", "🔋", "⚡", "⭐", "🌟", "🧠", "😤",
];

/** Bouton affichant l'emoji courant ; ouvre un popover de sélection au clic. */
export function EmojiPicker({
  value,
  onChange,
  fallback = "📦",
}: {
  value: string;
  onChange: (emoji: string) => void;
  /** Emoji affiché quand aucun n'est choisi. */
  fallback?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Choisir un emoji"
        aria-expanded={open}
        className="flex h-9 w-14 items-center justify-center rounded-control border border-iron bg-base-900 text-lg outline-none transition-colors hover:border-torch"
      >
        {value || fallback}
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-panel border border-iron bg-base-700 p-2 shadow-lg">
          <div className="grid grid-cols-8 gap-1">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => {
                  onChange(e);
                  setOpen(false);
                }}
                aria-label={e}
                className={`flex h-7 w-7 items-center justify-center rounded text-lg transition-colors hover:bg-base-500 ${
                  value === e ? "bg-torch/25 text-torch" : ""
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="mt-2 w-full rounded px-2 py-1 text-xs text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
            >
              Retirer l&apos;emoji
            </button>
          )}
        </div>
      )}
    </div>
  );
}
