import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { maps } from "@/lib/db/schema";
import { getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { MapManager } from "./MapManager";

type Params = { params: Promise<{ systemSlug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  return {
    title: system ? `Cartes — ${system.name}` : "Système introuvable",
  };
}

export default async function MjCartesPage({ params }: Params) {
  await requireMj();
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();

  const rows = db
    .select()
    .from(maps)
    .where(eq(maps.systemId, system.id))
    .orderBy(asc(maps.sortOrder))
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
          Cartes
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Uploade tes cartes. Déverrouille-les pour les rendre visibles des
          joueurs, qui pourront les afficher en plein écran. Elles sont partagées
          par toutes les sessions du système.
        </p>
        <MapManager
          systemSlug={system.slug}
          maps={rows.map((m) => ({
            id: m.id,
            name: m.name,
            isUnlocked: m.isUnlocked,
          }))}
        />
      </main>
    </>
  );
}
