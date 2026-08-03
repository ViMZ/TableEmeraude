import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSystemBySlug, getSessionBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { RollLog } from "@/components/dice/RollLog";
import { getRecentRollsMj } from "./actions";

type Params = {
  params: Promise<{ systemSlug: string; sessionSlug: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  const session = system
    ? await getSessionBySlug(system.id, sessionSlug)
    : undefined;
  return { title: session ? `Dés — ${session.name}` : "Session introuvable" };
}

export default async function MjDesPage({ params }: Params) {
  await requireMj();
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link
          href={`/mj/${system.slug}/s/${session.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {session.name}
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">
          Dés
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Journal des jets des joueurs, rafraîchi automatiquement.
        </p>
        <div className="mt-6">
          <RollLog
            load={getRecentRollsMj.bind(null, system.slug, session.slug)}
          />
        </div>
      </main>
    </>
  );
}
