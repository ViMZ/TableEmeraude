"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lightbox } from "@/components/maps/Lightbox";
import { MAP_ACCEPT_ATTR } from "@/lib/maps/constants";
import { deleteMap, toggleMapLock, uploadMap, type UploadState } from "./actions";

export type MapAdminView = { id: string; name: string; isUnlocked: boolean };

const initial: UploadState = {};

export function MapManager({
  slug,
  maps,
}: {
  slug: string;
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
        className="rounded-xl border border-divider bg-base-700 p-4"
      >
        <input type="hidden" name="slug" value={slug} />
        <label className="mb-2 block text-sm font-semibold text-content-strong">
          Ajouter une carte
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="file"
            accept={MAP_ACCEPT_ATTR}
            required
            className="min-w-0 flex-1 text-sm text-content-muted file:mr-3 file:rounded-md file:border-0 file:bg-base-500 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-content-strong hover:file:bg-base-400"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-blurple px-4 py-2 font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active disabled:opacity-60"
          >
            {pending ? "Envoi…" : "Uploader"}
          </button>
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
        <p className="rounded-xl border border-dashed border-divider p-6 text-center text-sm text-content-muted">
          Aucune carte pour l&apos;instant.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {maps.map((m) => (
            <li
              key={m.id}
              className="overflow-hidden rounded-lg border border-divider bg-base-700"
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
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                    m.isUnlocked
                      ? "bg-green/15 text-green"
                      : "bg-base-500 text-content-muted"
                  }`}
                >
                  {m.isUnlocked ? "Visible" : "Verrouillée"}
                </span>
                <button
                  type="button"
                  onClick={() => mutate(() => toggleMapLock(slug, m.id))}
                  disabled={busy}
                  className="rounded-md px-2 py-1 text-lg transition-colors hover:bg-base-500/60 disabled:opacity-50"
                  aria-label={m.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                  title={m.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                >
                  {m.isUnlocked ? "🔓" : "🔒"}
                </button>
                <button
                  type="button"
                  onClick={() => mutate(() => deleteMap(slug, m.id))}
                  disabled={busy}
                  className="rounded-md px-2 py-1 text-content-muted transition-colors hover:bg-base-500/60 hover:text-red disabled:opacity-50"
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
