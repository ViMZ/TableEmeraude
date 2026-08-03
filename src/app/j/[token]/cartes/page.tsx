import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { maps } from "@/lib/db/schema";
import { getGameByToken, requirePlayer } from "@/lib/auth/dal";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import { MapGallery } from "@/components/maps/MapGallery";

export default async function PlayerCartesPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const game = await getGameByToken(token);
  if (!game) notFound();

  const { player } = await requirePlayer(game.id, token);

  // Les cartes sont partagées au niveau du système ; seules les déverrouillées.
  const rows = db
    .select()
    .from(maps)
    .where(and(eq(maps.systemId, game.systemId), eq(maps.isUnlocked, true)))
    .orderBy(asc(maps.sortOrder))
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
        <h1 className="font-display text-2xl font-bold text-content-strong">Cartes</h1>
        <p className="mt-1 text-sm text-content-muted">
          Les cartes partagées par le MJ. Clique pour les afficher en plein écran.
        </p>
        <MapGallery maps={rows.map((m) => ({ id: m.id, name: m.name }))} />
      </main>
    </>
  );
}
