"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ACCEPT_ATTR,
  formatSize,
  iconForMime,
  isInlineViewable,
} from "@/lib/documents/constants";
import { Badge, Button, EmptyState, panelClass } from "@/components/ui";
import {
  deleteDocument,
  toggleDocumentLock,
  uploadDocument,
  type UploadState,
} from "./actions";

/** Forme sérialisable d'un document passée par la page serveur. */
export type DocView = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  isUnlocked: boolean;
};

const initial: UploadState = {};

export function DocumentManager({
  systemSlug,
  documents,
}: {
  systemSlug: string;
  documents: DocView[];
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(uploadDocument, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, startTransition] = useTransition();

  // Réinitialise le champ fichier et rafraîchit la liste après un upload réussi.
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
      {/* Formulaire d'upload */}
      <form
        ref={formRef}
        action={action}
        className={panelClass({ className: "p-4" })}
      >
        <input type="hidden" name="systemSlug" value={systemSlug} />
        <label className="mb-2 block font-display text-sm font-semibold text-content-strong">
          Ajouter un document
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="file"
            accept={ACCEPT_ATTR}
            required
            className="min-w-0 flex-1 text-sm text-content-muted file:mr-3 file:rounded-control file:border-0 file:bg-base-500 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-content-strong hover:file:bg-base-400"
          />
          <Button type="submit" disabled={pending}>
            {pending ? "Envoi…" : "Uploader"}
          </Button>
        </div>
        <p className="mt-2 text-xs text-content-faint">
          PDF, images, docx, odt, xlsx, txt, md — 25 Mo max. Les documents sont
          verrouillés (invisibles des joueurs) jusqu&apos;à ce que tu les
          déverrouilles.
        </p>
        {state.error && (
          <p className="mt-2 text-sm font-medium text-red">{state.error}</p>
        )}
      </form>

      {/* Liste */}
      {documents.length === 0 ? (
        <EmptyState icon="📜" title="Aucun document pour l'instant" />
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((d) => (
            <li
              key={d.id}
              className={panelClass({
                className: "flex flex-wrap items-center gap-3 p-3",
              })}
            >
              <span className="text-2xl leading-none" aria-hidden>
                {iconForMime(d.mimeType)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-content-strong">
                  {d.name}
                </p>
                <p className="text-xs text-content-faint">{formatSize(d.size)}</p>
              </div>

              <Badge tone={d.isUnlocked ? "green" : "bronze"}>
                {d.isUnlocked ? "Visible" : "Verrouillé"}
              </Badge>

              {isInlineViewable(d.mimeType) && (
                <a
                  href={`/api/documents/${d.id}`}
                  target="_blank"
                  rel="noopener"
                  className="rounded-control px-2.5 py-1.5 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
                >
                  Consulter
                </a>
              )}
              <a
                href={`/api/documents/${d.id}?download=1`}
                className="rounded-control px-2.5 py-1.5 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
              >
                Télécharger
              </a>
              <button
                type="button"
                onClick={() => mutate(() => toggleDocumentLock(systemSlug, d.id))}
                disabled={busy}
                className="rounded-control px-2 py-1.5 text-lg transition-colors hover:bg-base-500/60 disabled:opacity-50"
                aria-label={d.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                title={d.isUnlocked ? "Verrouiller" : "Déverrouiller"}
              >
                {d.isUnlocked ? "🔓" : "🔒"}
              </button>
              <button
                type="button"
                onClick={() => mutate(() => deleteDocument(systemSlug, d.id))}
                disabled={busy}
                className="rounded-control px-2 py-1.5 text-content-muted transition-colors hover:bg-base-500/60 hover:text-red disabled:opacity-50"
                aria-label="Supprimer le document"
              >
                🗑
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
