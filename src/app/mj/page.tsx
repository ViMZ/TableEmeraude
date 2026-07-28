import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { CreateGameForm } from "./CreateGameForm";

export const metadata: Metadata = { title: "Mes JDR" };

export default async function MjDashboardPage() {
  await requireMj();

  const allGames = db.select().from(games).orderBy(desc(games.createdAt)).all();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-2xl font-bold text-content-strong">Mes JDR</h1>
        <p className="mt-1 text-content-muted">
          Crée et gère tes parties. Chaque JDR a son propre espace isolé.
        </p>

        <div className="mt-6 rounded-xl border border-divider bg-base-700 p-5">
          <CreateGameForm />
        </div>

        <div className="mt-8">
          {allGames.length === 0 ? (
            <p className="rounded-xl border border-dashed border-divider p-10 text-center text-content-faint">
              Aucun JDR pour l&apos;instant. Crée le premier ci-dessus.
            </p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allGames.map((game) => (
                <li key={game.id}>
                  <Link
                    href={`/mj/${game.slug}`}
                    className="group block rounded-xl border border-divider bg-base-700 p-5 transition-colors hover:border-blurple hover:bg-base-500/60"
                  >
                    <h2 className="text-lg font-bold text-content-strong">
                      {game.name}
                    </h2>
                    <p className="mt-1 text-sm text-content-faint">
                      /{game.slug}
                    </p>
                    <span className="mt-4 inline-block text-sm font-semibold text-blurple opacity-0 transition-opacity group-hover:opacity-100">
                      Ouvrir →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
