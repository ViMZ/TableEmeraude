import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSystemBySlug, getSessionBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { NotesManager } from "@/components/notes/NotesManager";
import { listNotes } from "@/lib/notes/store";
import { createMjNote, deleteMjNote, updateMjNote } from "./actions";

type Params = {
  params: Promise<{ systemSlug: string; sessionSlug: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  const session = system
    ? await getSessionBySlug(system.id, sessionSlug)
    : undefined;
  return { title: session ? `Notes — ${session.name}` : "Session introuvable" };
}

export default async function MjNotesPage({ params }: Params) {
  await requireMj();
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();

  const notes = listNotes(session.id, "mj");

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link
          href={`/mj/${system.slug}/s/${session.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {session.name}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">
          Notes de MJ
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Tes notes de préparation et de séance. Privées : les joueurs ne les
          voient pas.
        </p>
        <NotesManager
          initialNotes={notes}
          emptyLabel="Crée ta première note de MJ."
          actions={{
            create: createMjNote.bind(null, system.slug, session.slug),
            update: updateMjNote.bind(null, system.slug, session.slug),
            remove: deleteMjNote.bind(null, system.slug, session.slug),
          }}
        />
      </main>
    </>
  );
}
