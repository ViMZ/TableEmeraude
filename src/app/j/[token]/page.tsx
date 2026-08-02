import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { players } from "@/lib/db/schema";
import { getGameByToken, getPlayerSession } from "@/lib/auth/dal";
import { Logo } from "@/components/Logo";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import { panelClass } from "@/components/ui";
import { ProfilePicker } from "./ProfilePicker";

type Params = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { token } = await params;
  const game = await getGameByToken(token);
  return { title: game ? game.name : "Partie introuvable" };
}

const SECTIONS = [
  { key: "fiche", label: "Ma fiche", emoji: "🧙", desc: "Mon personnage" },
  { key: "cartes", label: "Cartes", emoji: "🗺️", desc: "Lieux découverts" },
  { key: "notes", label: "Mes notes", emoji: "📝", desc: "Mes prises de notes" },
];

export default async function PlayerEntryPage({ params }: Params) {
  const { token } = await params;
  const game = await getGameByToken(token);
  if (!game) notFound();

  const current = await getPlayerSession(game.id);

  // Déjà connecté → espace joueur.
  if (current) {
    return (
      <>
        <PlayerHeader
          token={token}
          gameId={game.id}
          gameName={game.name}
          playerName={current.player.name}
        />
        <main className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="font-display text-2xl font-bold text-content-strong">
            Bienvenue, {current.player.name}
          </h1>
          <p className="mt-1 text-content-muted">{game.name}</p>

          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {SECTIONS.map((s) => (
              <Link
                key={s.key}
                href={`/j/${token}/${s.key}`}
                className={panelClass({
                  interactive: true,
                  className: "group p-5",
                })}
              >
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-control border border-iron bg-base-500 text-xl">
                  {s.emoji}
                </div>
                <h2 className="font-display font-bold text-content-strong">
                  {s.label}
                </h2>
                <p className="mt-0.5 text-sm text-content-faint">{s.desc}</p>
              </Link>
            ))}
          </section>
        </main>
      </>
    );
  }

  // Sinon : sélection / création de profil.
  const list = db
    .select({ id: players.id, name: players.name })
    .from(players)
    .where(eq(players.gameId, game.id))
    .orderBy(asc(players.name))
    .all();

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo size={40} withWordmark={false} />
          <h1 className="mt-4 font-display text-2xl font-bold text-content-strong">
            {game.name}
          </h1>
          <p className="mt-1 text-content-muted">
            Choisis ton espace ou crée le tien pour rejoindre la partie.
          </p>
        </div>
        <ProfilePicker token={token} players={list} />
      </div>
    </div>
  );
}
