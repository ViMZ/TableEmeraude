import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { DocumentManager } from "./DocumentManager";

type Params = { params: Promise<{ systemSlug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  return {
    title: system ? `Documents — ${system.name}` : "Système introuvable",
  };
}

export default async function MjDocumentsPage({ params }: Params) {
  await requireMj();
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();

  const docs = db
    .select()
    .from(documents)
    .where(eq(documents.systemId, system.id))
    .orderBy(asc(documents.sortOrder))
    .all();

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
          Documents de référence
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Uploade des documents (règles, cartes, aides de jeu). Déverrouille-les
          pour les rendre consultables par les joueurs.
        </p>
        <DocumentManager
          systemSlug={system.slug}
          documents={docs.map((d) => ({
            id: d.id,
            name: d.name,
            mimeType: d.mimeType,
            size: d.size,
            isUnlocked: d.isUnlocked,
          }))}
        />
      </main>
    </>
  );
}
