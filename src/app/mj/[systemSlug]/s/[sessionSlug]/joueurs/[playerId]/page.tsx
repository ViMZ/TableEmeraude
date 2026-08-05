import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { characterSheets } from "@/lib/db/schema";
import { getSessionBySlug, getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { getSessionPlayer } from "@/lib/players/store";
import { MjHeader } from "@/components/mj/MjHeader";
import { SheetView } from "@/components/sheets/SheetView";
import { EmptyState } from "@/components/ui";
import { coerceData, parseTemplate } from "@/lib/sheets/resolve";
import { formatDate, formatRelative } from "@/lib/dates";

type Params = {
  params: Promise<{
    systemSlug: string;
    sessionSlug: string;
    playerId: string;
  }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { systemSlug, sessionSlug, playerId } = await params;
  const system = await getSystemBySlug(systemSlug);
  const session = system
    ? await getSessionBySlug(system.id, sessionSlug)
    : undefined;
  const player = session ? getSessionPlayer(session.id, playerId) : undefined;
  return { title: player ? `${player.name} — fiche` : "Joueur introuvable" };
}

export default async function MjPlayerSheetPage({ params }: Params) {
  await requireMj();
  const { systemSlug, sessionSlug, playerId } = await params;
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();
  const player = getSessionPlayer(session.id, playerId);
  if (!player) notFound();

  const template = parseTemplate(system.config);
  const sheet = db
    .select()
    .from(characterSheets)
    .where(eq(characterSheets.playerId, player.id))
    .get();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Link
          href={`/mj/${system.slug}/s/${session.slug}/joueurs`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← Joueurs
        </Link>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
          <h1 className="font-display text-2xl font-bold text-content-strong">
            {player.name}
          </h1>
          <span className="text-xs text-content-faint">
            créé le {formatDate(player.createdAt)} ·{" "}
            {player.lastSeenAt
              ? `vu ${formatRelative(player.lastSeenAt)}`
              : "jamais connecté"}
          </span>
        </div>
        <p className="mt-1 text-sm text-content-muted">
          Fiche du personnage, en lecture seule.
        </p>

        <div className="mt-6">
          {!template || template.sections.length === 0 ? (
            <EmptyState icon="🧙" title="Aucune fiche">
              La fiche de ce système n&apos;est pas encore configurée.
            </EmptyState>
          ) : (
            <SheetView
              template={template}
              data={coerceData(template, sheet?.data)}
              gameId={session.id}
              playerId={player.id}
            />
          )}
        </div>
      </main>
    </>
  );
}
