import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { systems } from "@/lib/db/schema";
import { requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { Panel, panelClass, EmptyState } from "@/components/ui";
import { CreateSystemForm } from "./CreateSystemForm";

export const metadata: Metadata = { title: "Mes systèmes de jeu" };

export default async function MjDashboardPage() {
  const session = await requireMj();

  const allSystems = db
    .select()
    .from(systems)
    .where(eq(systems.mjId, session.mjId))
    .orderBy(desc(systems.createdAt))
    .all();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-2xl font-bold text-content-strong">
          Mes systèmes de jeu
        </h1>
        <p className="mt-1 text-content-muted">
          Crée un système (règles + gabarit de fiche, cartes et documents), puis
          ouvre-y des sessions de jeu.
        </p>

        <Panel className="mt-6 p-5">
          <CreateSystemForm />
        </Panel>

        <div className="mt-8">
          {allSystems.length === 0 ? (
            <EmptyState icon="📜" title="Aucun système pour l'instant">
              Crée le premier ci-dessus.
            </EmptyState>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allSystems.map((system) => (
                <li key={system.id}>
                  <Link
                    href={`/mj/${system.slug}`}
                    className={panelClass({
                      interactive: true,
                      className: "group block p-5",
                    })}
                  >
                    <h2 className="font-display text-lg font-bold text-content-strong">
                      {system.name}
                    </h2>
                    <p className="mt-1 text-sm text-content-faint">
                      /{system.slug}
                    </p>
                    <span className="mt-4 inline-block font-display text-sm font-semibold text-torch opacity-0 transition-opacity group-hover:opacity-100">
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
