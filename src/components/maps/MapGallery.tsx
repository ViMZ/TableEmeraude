"use client";

import { useState } from "react";
import { Lightbox } from "./Lightbox";

export type MapView = { id: string; name: string };

/**
 * Galerie de cartes en lecture (côté joueur) : vignettes cliquables qui ouvrent
 * la carte en plein écran dans l'application. Les images sont servies par le
 * Route Handler `/api/maps/[id]` (auth + déverrouillage revérifiés).
 */
export function MapGallery({ maps }: { maps: MapView[] }) {
  const [open, setOpen] = useState<MapView | null>(null);

  if (maps.length === 0) {
    return (
      <p className="mt-6 rounded-xl border border-dashed border-divider p-6 text-center text-sm text-content-muted">
        Aucune carte disponible pour l&apos;instant.
      </p>
    );
  }

  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {maps.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => setOpen(m)}
              className="group block w-full overflow-hidden rounded-lg border border-divider bg-base-700 text-left transition-colors hover:border-blurple"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/maps/${m.id}`}
                alt={m.name}
                loading="lazy"
                className="aspect-video w-full object-cover"
              />
              <span className="block truncate px-2.5 py-2 text-sm font-medium text-content-strong">
                {m.name}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <Lightbox
          src={`/api/maps/${open.id}`}
          alt={open.name}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
