import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { emptyTemplate, parseTemplate } from "@/lib/sheets/resolve";
import { SheetTemplateEditor } from "./SheetTemplateEditor";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  return { title: game ? `Fiches — ${game.name}` : "JDR introuvable" };
}

export default async function MjFichesPage({ params }: Params) {
  await requireMj();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const template = parseTemplate(game.config) ?? emptyTemplate();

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
          Fiches de personnage
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Compose le gabarit de fiche propre à ce JDR en empilant des sections.
          Les joueurs le rempliront depuis leur espace.
        </p>
        <SheetTemplateEditor slug={game.slug} initialTemplate={template} />
      </main>
    </>
  );
}
