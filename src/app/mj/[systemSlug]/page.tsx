import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { requireMj, getSystemBySlug } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Panel, panelClass, EmptyState } from "@/components/ui";
import { CreateSessionForm } from "./CreateSessionForm";
import { deleteSystem, deleteSession } from "./actions";

type Params = { params: Promise<{ systemSlug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  return { title: system ? system.name : "Système introuvable" };
}

const SECTIONS = [
  { key: "fiches", label: "Fiches", emoji: "🧙", desc: "Gabarit de personnage" },
  { key: "cartes", label: "Cartes", emoji: "🗺️", desc: "Cartes du système" },
  {
    key: "documents",
    label: "Documents",
    emoji: "📚",
    desc: "Documents de référence",
  },
];

export default async function MjSystemPage({ params }: Params) {
  await requireMj();
  const { systemSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();

  const sessions = db
    .select()
    .from(games)
    .where(eq(games.systemId, system.id))
    .orderBy(asc(games.createdAt))
    .all();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href="/mj"
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← Mes systèmes
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold text-content-strong">
            {system.name}
          </h1>
          <ConfirmDeleteButton
            action={deleteSystem.bind(null, systemSlug)}
            confirmLabel={`Supprimer le système « ${system.name} » ? Toutes ses sessions et données joueur seront définitivement effacées.`}
          >
            🗑 Supprimer le système
          </ConfirmDeleteButton>
        </div>

        {/* Contenu partagé du système */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.key}
              href={`/mj/${system.slug}/${s.key}`}
              className={panelClass({ interactive: true, className: "group p-5" })}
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

        {/* Sessions */}
        <h2 className="mt-10 font-display text-xl font-bold text-content-strong">
          Sessions
        </h2>
        <p className="mt-1 text-sm text-content-muted">
          Chaque session a son propre lien d&apos;invitation, ses joueurs et ses
          notes. Toutes partagent le gabarit, les cartes et les documents du
          système.
        </p>

        <Panel className="mt-4 p-5">
          <CreateSessionForm systemSlug={system.slug} />
        </Panel>

        <div className="mt-6">
          {sessions.length === 0 ? (
            <EmptyState icon="📜" title="Aucune session pour l'instant">
              Crée la première ci-dessus.
            </EmptyState>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sessions.map((session) => (
                <li key={session.id} className="flex flex-col">
                  <Link
                    href={`/mj/${system.slug}/s/${session.slug}`}
                    className={panelClass({
                      interactive: true,
                      className: "group flex-1 p-5",
                    })}
                  >
                    <h3 className="font-display text-lg font-bold text-content-strong">
                      {session.name}
                    </h3>
                    <p className="mt-1 text-sm text-content-faint">
                      /{session.slug}
                    </p>
                    <span className="mt-4 inline-block font-display text-sm font-semibold text-torch opacity-0 transition-opacity group-hover:opacity-100">
                      Ouvrir →
                    </span>
                  </Link>
                  <ConfirmDeleteButton
                    action={deleteSession.bind(null, system.slug, session.slug)}
                    confirmLabel={`Supprimer la session « ${session.name} » ? Ses joueurs, fiches, notes et jets seront effacés (cartes/documents du système conservés).`}
                    className="mt-2"
                  >
                    🗑 Supprimer la session
                  </ConfirmDeleteButton>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
