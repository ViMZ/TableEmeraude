import { notFound } from "next/navigation";
import { getGameByToken, requirePlayer } from "@/lib/auth/dal";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import { EnConstruction } from "@/components/EnConstruction";

/** Gabarit temporaire d'une sous-section joueur, protégée par la session. */
export async function PlayerSectionStub({
  token,
  emoji,
  titre,
  description,
}: {
  token: string;
  emoji: string;
  titre: string;
  description: string;
}) {
  const game = await getGameByToken(token);
  if (!game) notFound();

  const { player } = await requirePlayer(game.id, token);

  return (
    <>
      <PlayerHeader
        token={token}
        gameId={game.id}
        gameName={game.name}
        playerName={player.name}
      />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <EnConstruction emoji={emoji} titre={titre} description={description} />
      </main>
    </>
  );
}
