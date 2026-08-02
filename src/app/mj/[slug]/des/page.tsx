import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGameBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { RollLog } from "@/components/dice/RollLog";
import { getRecentRollsMj } from "./actions";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  return { title: game ? `Dés — ${game.name}` : "JDR introuvable" };
}

export default async function MjDesPage({ params }: Params) {
  await requireMj();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link
          href={`/mj/${game.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {game.name}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">Dés</h1>
        <p className="mt-1 text-sm text-content-muted">
          Journal des jets des joueurs, rafraîchi automatiquement.
        </p>
        <div className="mt-6">
          <RollLog load={getRecentRollsMj.bind(null, game.slug)} />
        </div>
      </main>
    </>
  );
}
