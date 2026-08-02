import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMj, getGameBySlug } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { Panel, panelClass } from "@/components/ui";
import { CopyInviteLink } from "./CopyInviteLink";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  return { title: game ? game.name : "JDR introuvable" };
}

const SECTIONS = [
  { key: "joueurs", label: "Joueurs", emoji: "👥", desc: "Profils des joueurs" },
  { key: "cartes", label: "Cartes", emoji: "🗺️", desc: "Cartes et déverrouillage" },
  { key: "fiches", label: "Fiches", emoji: "🧙", desc: "Fiches de personnage" },
  { key: "des", label: "Dés", emoji: "🎲", desc: "Journal des jets" },
  { key: "notes", label: "Notes", emoji: "📝", desc: "Notes de MJ" },
  {
    key: "documents",
    label: "Documents",
    emoji: "📚",
    desc: "Documents de référence",
  },
];

export default async function MjGamePage({ params }: Params) {
  await requireMj();
  const { slug } = await params;
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href="/mj"
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← Mes JDR
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">
          {game.name}
        </h1>

        <Panel className="mt-6 p-5">
          <h2 className="font-display text-sm font-semibold text-content-strong">
            Lien pour les joueurs
          </h2>
          <p className="mb-3 mt-1 text-sm text-content-muted">
            Partage ce lien unique. Chaque joueur y créera son espace (nom + mot
            de passe) et retrouvera sa fiche.
          </p>
          <CopyInviteLink token={game.inviteToken} />
        </Panel>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTIONS.map((s) => (
            <Link
              key={s.key}
              href={`/mj/${game.slug}/${s.key}`}
              className={panelClass({
                interactive: true,
                className: "group p-5",
              })}
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-control border border-iron bg-base-500 text-xl">
                {s.emoji}
              </div>
              <h3 className="font-display font-bold text-content-strong">
                {s.label}
              </h3>
              <p className="mt-0.5 text-sm text-content-faint">{s.desc}</p>
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
