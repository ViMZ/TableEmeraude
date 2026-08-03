import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { getGameByToken, requirePlayer } from "@/lib/auth/dal";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import {
  formatSize,
  iconForMime,
  isInlineViewable,
} from "@/lib/documents/constants";

export default async function PlayerDocumentsPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const game = await getGameByToken(token);
  if (!game) notFound();

  const { player } = await requirePlayer(game.id, token);

  // Les documents sont partagés au niveau du système ; seuls les déverrouillés.
  const docs = db
    .select()
    .from(documents)
    .where(
      and(eq(documents.systemId, game.systemId), eq(documents.isUnlocked, true)),
    )
    .orderBy(asc(documents.sortOrder))
    .all();

  return (
    <>
      <PlayerHeader
        token={token}
        gameId={game.id}
        gameName={game.name}
        playerName={player.name}
      />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold text-content-strong">
          Documents de référence
        </h1>
        <p className="mt-1 text-sm text-content-muted">
          Les documents partagés par le MJ. Consulte-les en ligne ou télécharge-les.
        </p>

        {docs.length === 0 ? (
          <p className="mt-6 rounded-panel border-2 border-dashed border-iron p-6 text-center text-sm text-content-muted">
            Aucun document disponible pour l&apos;instant.
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-2">
            {docs.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center gap-3 rounded-panel border-2 border-iron bg-base-700 p-3"
              >
                <span className="text-2xl leading-none" aria-hidden>
                  {iconForMime(d.mimeType)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-content-strong">
                    {d.name}
                  </p>
                  <p className="text-xs text-content-faint">
                    {formatSize(d.size)}
                  </p>
                </div>
                {isInlineViewable(d.mimeType) && (
                  <a
                    href={`/api/documents/${d.id}`}
                    target="_blank"
                    rel="noopener"
                    className="rounded-md bg-base-500 px-3 py-1.5 text-sm font-medium text-content-strong transition-colors hover:bg-base-400"
                  >
                    Consulter
                  </a>
                )}
                <a
                  href={`/api/documents/${d.id}?download=1`}
                  className="rounded-md px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
                >
                  Télécharger
                </a>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
