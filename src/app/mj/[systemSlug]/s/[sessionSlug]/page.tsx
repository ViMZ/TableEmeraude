import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMj, getSystemBySlug, getSessionBySlug } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Panel, panelClass } from "@/components/ui";
import { CopyInviteLink } from "./CopyInviteLink";
import { deleteSession } from "../../actions";

type Params = {
  params: Promise<{ systemSlug: string; sessionSlug: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  const session = system
    ? await getSessionBySlug(system.id, sessionSlug)
    : undefined;
  return { title: session ? session.name : "Session introuvable" };
}

const SECTIONS = [
  { key: "joueurs", label: "Joueurs", emoji: "👥", desc: "Profils des joueurs" },
  { key: "des", label: "Dés", emoji: "🎲", desc: "Journal des jets" },
  { key: "notes", label: "Notes", emoji: "📝", desc: "Notes de MJ" },
];

export default async function MjSessionPage({ params }: Params) {
  await requireMj();
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href={`/mj/${system.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {system.name}
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold text-content-strong">
            {session.name}
          </h1>
          <ConfirmDeleteButton
            action={deleteSession.bind(null, system.slug, session.slug)}
            confirmLabel={`Supprimer la session « ${session.name} » ? Ses joueurs, fiches, notes et jets seront effacés.`}
          >
            🗑 Supprimer la session
          </ConfirmDeleteButton>
        </div>

        <Panel className="mt-6 p-5">
          <h2 className="font-display text-sm font-semibold text-content-strong">
            Lien pour les joueurs
          </h2>
          <p className="mb-3 mt-1 text-sm text-content-muted">
            Partage ce lien unique à cette session. Chaque joueur y créera son
            espace (nom + mot de passe) et retrouvera sa fiche.
          </p>
          <CopyInviteLink token={session.inviteToken} />
        </Panel>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.key}
              href={`/mj/${system.slug}/s/${session.slug}/${s.key}`}
              className={panelClass({ interactive: true, className: "group p-5" })}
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
