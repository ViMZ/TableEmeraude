import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { maps } from "@/lib/db/schema";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { MapManager } from "./MapManager";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  return { title: game ? `Cartes — ${game.name}` : "JDR introuvable" };
}

export default async function MjCartesPage({ params }: Params) {
  await requireMj();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  const rows = db
    .select()
    .from(maps)
    .where(eq(maps.gameId, game.id))
    .orderBy(asc(maps.sortOrder))
    .all();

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
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">Cartes</h1>
        <p className="mt-1 text-sm text-content-muted">
          Uploade tes cartes. Déverrouille-les pour les rendre visibles des
          joueurs, qui pourront les afficher en plein écran.
        </p>
        <MapManager
          slug={game.slug}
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
