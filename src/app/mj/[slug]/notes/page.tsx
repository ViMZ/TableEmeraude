import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { NotesManager } from "@/components/notes/NotesManager";
import { listNotes } from "@/lib/notes/store";
import { createMjNote, deleteMjNote, updateMjNote } from "./actions";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  return { title: game ? `Notes — ${game.name}` : "JDR introuvable" };
}

export default async function MjNotesPage({ params }: Params) {
  await requireMj();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const notes = listNotes(game.id, "mj");

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link
          href={`/mj/${game.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {game.name}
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
            create: createMjNote.bind(null, slug),
            update: updateMjNote.bind(null, slug),
            remove: deleteMjNote.bind(null, slug),
          }}
        />
      </main>
    </>
  );
}
