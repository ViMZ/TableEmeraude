import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { emptyTemplate, parseTemplate } from "@/lib/sheets/resolve";
import { SheetTemplateEditor } from "./SheetTemplateEditor";

type Params = { params: Promise<{ systemSlug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  return {
    title: system ? `Fiches — ${system.name}` : "Système introuvable",
  };
}

export default async function MjFichesPage({ params }: Params) {
  await requireMj();
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();

  const template = parseTemplate(system.config) ?? emptyTemplate();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link
          href={`/mj/${system.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {system.name}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">
          Gabarit de fiche
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Compose le gabarit de fiche du système en empilant des sections. Il
          est partagé par toutes les sessions ; les joueurs le rempliront depuis
          leur espace.
        </p>
        <SheetTemplateEditor systemSlug={system.slug} initialTemplate={template} />
      </main>
    </>
  );
}
