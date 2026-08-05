import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSessionBySlug, getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { buttonClass, EmptyState, Panel } from "@/components/ui";
import { listSessionPlayers } from "@/lib/players/store";
import { formatDate, formatRelative } from "@/lib/dates";
import { CopyInviteLink } from "../CopyInviteLink";
import { deletePlayer } from "./actions";

type Params = {
  params: Promise<{ systemSlug: string; sessionSlug: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  const session = system
    ? await getSessionBySlug(system.id, sessionSlug)
    : undefined;
  return { title: session ? `Joueurs — ${session.name}` : "Session introuvable" };
}

export default async function MjJoueursPage({ params }: Params) {
  await requireMj();
  const { systemSlug, sessionSlug } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();

  const roster = listSessionPlayers(session.id);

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
          Joueurs
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Les profils créés sur cette session. Consulte leur fiche ou retire un
          profil.
        </p>

        {roster.length === 0 ? (
          <EmptyState className="mt-6" icon="👥" title="Aucun joueur pour l'instant">
            <p>
              Partage le lien d&apos;invitation pour que tes joueurs créent leur
              espace.
            </p>
            <div className="mt-4">
              <CopyInviteLink token={session.inviteToken} />
            </div>
          </EmptyState>
        ) : (
          <ul className="mt-6 flex flex-col gap-3">
            {roster.map((p) => (
              <li key={p.id}>
                <Panel className="flex flex-wrap items-center gap-4 p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-iron bg-base-500 font-display text-lg font-bold text-content-strong">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-content-strong">
                      {p.name}
                    </div>
                    <div className="mt-0.5 text-xs text-content-faint">
                      créé le {formatDate(p.createdAt)} ·{" "}
                      {p.lastSeenAt
                        ? `vu ${formatRelative(p.lastSeenAt)}`
                        : "jamais connecté"}{" "}
                      · 🎲 {p.rollCount} {p.rollCount > 1 ? "jets" : "jet"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/mj/${system.slug}/s/${session.slug}/joueurs/${p.id}`}
                      className={buttonClass({ variant: "secondary", size: "sm" })}
                    >
                      Consulter la fiche
                    </Link>
                    <ConfirmDeleteButton
                      action={deletePlayer.bind(
                        null,
                        system.slug,
                        session.slug,
                        p.id,
                      )}
                      confirmLabel={`Supprimer le profil « ${p.name} » ? Sa fiche, ses notes et ses jets seront effacés.`}
                    >
                      🗑
                    </ConfirmDeleteButton>
                  </div>
                </Panel>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
