"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ACCEPT_ATTR,
  formatSize,
  iconForMime,
  isInlineViewable,
} from "@/lib/documents/constants";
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
  slug,
  documents,
}: {
  slug: string;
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
        className="rounded-xl border border-divider bg-base-700 p-4"
      >
        <input type="hidden" name="slug" value={slug} />
        <label className="mb-2 block text-sm font-semibold text-content-strong">
          Ajouter un document
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="file"
            accept={ACCEPT_ATTR}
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
        <p className="rounded-xl border border-dashed border-divider p-6 text-center text-sm text-content-muted">
          Aucun document pour l&apos;instant.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-divider bg-base-700 p-3"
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

              <span
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                  d.isUnlocked
                    ? "bg-green/15 text-green"
                    : "bg-base-500 text-content-muted"
                }`}
              >
                {d.isUnlocked ? "Visible" : "Verrouillé"}
              </span>

              {isInlineViewable(d.mimeType) && (
                <a
                  href={`/api/documents/${d.id}`}
                  target="_blank"
                  rel="noopener"
                  className="rounded-md px-2.5 py-1.5 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
                >
                  Consulter
                </a>
              )}
              <a
                href={`/api/documents/${d.id}?download=1`}
                className="rounded-md px-2.5 py-1.5 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
              >
                Télécharger
              </a>
              <button
                type="button"
                onClick={() => mutate(() => toggleDocumentLock(slug, d.id))}
                disabled={busy}
                className="rounded-md px-2 py-1.5 text-lg transition-colors hover:bg-base-500/60 disabled:opacity-50"
                aria-label={d.isUnlocked ? "Verrouiller" : "Déverrouiller"}
                title={d.isUnlocked ? "Verrouiller" : "Déverrouiller"}
              >
                {d.isUnlocked ? "🔓" : "🔒"}
              </button>
              <button
                type="button"
                onClick={() => mutate(() => deleteDocument(slug, d.id))}
                disabled={busy}
                className="rounded-md px-2 py-1.5 text-content-muted transition-colors hover:bg-base-500/60 hover:text-red disabled:opacity-50"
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
