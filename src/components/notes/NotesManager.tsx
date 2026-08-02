"use client";

import { useEffect, useRef, useState } from "react";
import type { NoteView } from "@/lib/notes/store";
import { Button, Input, EmptyState } from "@/components/ui";
import { RichTextEditor } from "./RichTextEditor";

/**
 * Actions serveur déjà `bind`-ées au JDR courant (slug MJ ou token joueur), pour
 * rendre ce composant réutilisable côté MJ **et** joueur.
 */
export type NoteActions = {
  create: () => Promise<NoteView | null>;
  update: (
    id: string,
    patch: { title?: string; content?: string },
  ) => Promise<{ ok?: boolean; error?: string }>;
  remove: (id: string) => Promise<{ ok?: boolean; error?: string }>;
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

/** Délai d'autosave après la dernière frappe (ms), aligné sur les fiches. */
const SAVE_DEBOUNCE_MS = 700;

export function NotesManager({
  initialNotes,
  actions,
  emptyLabel,
}: {
  initialNotes: NoteView[];
  actions: NoteActions;
  /** Texte du bouton/état vide (« Nouvelle note » vs contexte). */
  emptyLabel: string;
}) {
  const [notes, setNotes] = useState<NoteView[]>(initialNotes);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialNotes[0]?.id ?? null,
  );
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [creating, setCreating] = useState(false);
  // Aperçu (lecture épurée) par défaut ; l'édition se fait à la demande.
  const [mode, setMode] = useState<"view" | "edit">("view");

  // Miroir de `notes` pour lire l'état à jour dans les callbacks de setTimeout
  // (synchronisé après commit ; les timers ne lisent la valeur qu'à +700 ms).
  const notesRef = useRef(notes);
  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);
  // Un timer d'autosave par note (une édition sur A ne doit pas annuler B).
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  /** Planifie la sauvegarde de la note `id` : envoie titre + contenu à jour. */
  const scheduleSave = (id: string) => {
    setStatus("saving");
    const existing = timers.current.get(id);
    if (existing) clearTimeout(existing);
    timers.current.set(
      id,
      setTimeout(() => {
        const note = notesRef.current.find((n) => n.id === id);
        if (!note) return;
        actions
          .update(id, { title: note.title, content: note.content })
          .then((r) => setStatus(r?.error ? "error" : "saved"))
          .catch(() => setStatus("error"));
      }, SAVE_DEBOUNCE_MS),
    );
  };

  const patch = (id: string, p: Partial<NoteView>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...p } : n)));
    scheduleSave(id);
  };

  const create = async () => {
    setCreating(true);
    try {
      const note = await actions.create();
      if (!note) {
        setStatus("error");
        return;
      }
      setNotes((prev) => [note, ...prev]);
      setSelectedId(note.id);
      setMode("edit"); // une note fraîche s'ouvre directement en édition.
    } finally {
      setCreating(false);
    }
  };

  const remove = async (id: string) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id ?? null);
      return next;
    });
    await actions.remove(id);
  };

  return (
    <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start">
      {/* Liste des notes */}
      <aside className="md:w-64 md:shrink-0">
        <Button
          variant="primary"
          onClick={create}
          disabled={creating}
          className="mb-2 w-full"
        >
          {creating ? "Création…" : "+ Nouvelle note"}
        </Button>
        {notes.length === 0 ? (
          <EmptyState className="px-4 py-6">Aucune note. {emptyLabel}</EmptyState>
        ) : (
          <ul className="flex flex-col gap-1">
            {notes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full truncate rounded-control px-3 py-2 text-left text-sm transition-colors ${
                    n.id === selectedId
                      ? "bg-base-500 text-content-strong"
                      : "text-content-muted hover:bg-base-500/60 hover:text-content-strong"
                  }`}
                >
                  {n.title.trim() || "Sans titre"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Éditeur de la note sélectionnée */}
      <section className="min-w-0 flex-1">
        {selected ? (
          <div className="flex flex-col gap-3">
            {/* Barre : basculement Aperçu / Édition, et suppression en édition. */}
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-control border border-iron bg-base-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setMode("view")}
                  aria-pressed={mode === "view"}
                  className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
                    mode === "view"
                      ? "bg-base-500 text-content-strong"
                      : "text-content-muted hover:text-content-strong"
                  }`}
                >
                  Aperçu
                </button>
                <button
                  type="button"
                  onClick={() => setMode("edit")}
                  aria-pressed={mode === "edit"}
                  className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
                    mode === "edit"
                      ? "bg-base-500 text-content-strong"
                      : "text-content-muted hover:text-content-strong"
                  }`}
                >
                  Édition
                </button>
              </div>
              {mode === "edit" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(selected.id)}
                  className="ml-auto hover:bg-red/10 hover:text-red"
                  aria-label="Supprimer la note"
                >
                  🗑
                </Button>
              )}
            </div>

            {mode === "edit" ? (
              <>
                <Input
                  value={selected.title}
                  onChange={(e) => patch(selected.id, { title: e.target.value })}
                  placeholder="Titre de la note"
                  className="min-w-0 flex-1 text-lg font-semibold"
                />
                <RichTextEditor
                  key={`${selected.id}:edit`}
                  content={selected.content}
                  onChange={(json) => patch(selected.id, { content: json })}
                />
                <div
                  aria-live="polite"
                  className="h-5 text-sm font-medium text-content-faint"
                >
                  {status === "saving" && "Enregistrement…"}
                  {status === "saved" && (
                    <span className="text-green">Enregistré ✓</span>
                  )}
                  {status === "error" && (
                    <span className="text-red">Échec de l&apos;enregistrement</span>
                  )}
                </div>
              </>
            ) : (
              <article className="px-1">
                <h1 className="mb-3 font-display text-2xl font-bold text-content-strong">
                  {selected.title.trim() || "Sans titre"}
                </h1>
                <RichTextEditor
                  key={`${selected.id}:view`}
                  content={selected.content}
                  editable={false}
                />
              </article>
            )}
          </div>
        ) : (
          <EmptyState icon="📝" title="Aucune note ouverte">
            Sélectionne une note à gauche, ou crée-en une nouvelle.
          </EmptyState>
        )}
      </section>
    </div>
  );
}
