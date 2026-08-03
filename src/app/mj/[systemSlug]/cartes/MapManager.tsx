"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lightbox } from "@/components/maps/Lightbox";
import { Badge, Button, EmptyState, panelClass } from "@/components/ui";
import { MAP_ACCEPT_ATTR } from "@/lib/maps/constants";
import { deleteMap, toggleMapLock, uploadMap, type UploadState } from "./actions";

export type MapAdminView = { id: string; name: string; isUnlocked: boolean };

const initial: UploadState = {};

export function MapManager({
  systemSlug,
  maps,
}: {
  systemSlug: string;
  maps: MapAdminView[];
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(uploadMap, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, startTransition] = useTransition();
  const [open, setOpen] = useState<MapAdminView | null>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  const mutate = (fn: () => Promise<void>) =>
    startTransition(async () => {
      await fn();
      router.refresh();
    });

  return (
    <div className="mt-6 flex flex-col gap-6">
      {/* Upload */}
      <form
        ref={formRef}
        action={action}
        className={panelClass({ className: "p-4" })}
      >
        <input type="hidden" name="systemSlug" value={systemSlug} />
        <label className="mb-2 block font-display text-sm font-semibold text-content-strong">
          Ajouter une carte
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="file"
            accept={MAP_ACCEPT_ATTR}
            required
            className="min-w-0 flex-1 text-sm text-content-muted file:mr-3 file:rounded-control file:border-0 file:bg-base-500 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-content-strong hover:file:bg-base-400"
          />
          <Button type="submit" disabled={pending}>
            {pending ? "Envoi…" : "Uploader"}
          </Button>
        </div>
        <p className="mt-2 text-xs text-content-faint">
          Images (png, jpg, webp, gif) — 15 Mo max. Verrouillées (invisibles des
          joueurs) jusqu&apos;à ce que tu les déverrouilles.
        </p>
        {state.error && (
          <p className="mt-2 text-sm font-medium text-red">{state.error}</p>
        )}
      </form>

      {/* Grille */}
      {maps.length === 0 ? (
        <EmptyState icon="🗺️" title="Aucune carte pour l'instant" />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {maps.map((m) => (
            <li
              key={m.id}
              className={panelClass({ className: "overflow-hidden" })}
            >
              <button
                type="button"
                onClick={() => setOpen(m)}
                className="block w-full"
                aria-label={`Agrandir ${m.name}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/maps/${m.id}`}
                  alt={m.name}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-opacity hover:opacity-90"
                />
              </button>
              <div className="flex items-center gap-2 p-2.5">
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-content-strong">
                  {m.name}
                </span>
                <Badge tone={m.isUnlocked ? "green" : "bronze"}>
                  {m.isUnlocked ? "Visible" : "Verrouillée"}
                </Badge>
                <button
                  type="button"
                  onClick={() => mutate(() => toggleMapLock(systemSlug, m.id))}
                  disabled={busy}
                  className="rounded-control px-2 py-1 text-lg transition-colors hover:bg-base-500/60 disabled:opacity-50"
                  aria-label={m.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                  title={m.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                >
                  {m.isUnlocked ? "🔓" : "🔒"}
                </button>
                <button
                  type="button"
                  onClick={() => mutate(() => deleteMap(systemSlug, m.id))}
                  disabled={busy}
                  className="rounded-control px-2 py-1 text-content-muted transition-colors hover:bg-base-500/60 hover:text-red disabled:opacity-50"
                  aria-label="Supprimer la carte"
                >
                  🗑
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {open && (
        <Lightbox
          src={`/api/maps/${open.id}`}
          alt={open.name}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
