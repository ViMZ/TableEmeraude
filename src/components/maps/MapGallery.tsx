"use client";

import { useState } from "react";
import { panelClass, EmptyState } from "@/components/ui";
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
      <EmptyState icon="🗺️" title="Aucune carte" className="mt-6">
        Aucune carte disponible pour l&apos;instant.
      </EmptyState>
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
              className={panelClass({
                interactive: true,
                className: "group block w-full overflow-hidden text-left",
              })}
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
