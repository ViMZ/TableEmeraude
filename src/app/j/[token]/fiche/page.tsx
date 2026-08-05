import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { characterSheets } from "@/lib/db/schema";
import {
  getGameByToken,
  getSystemById,
  requirePlayer,
} from "@/lib/auth/dal";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import { RollLog } from "@/components/dice/RollLog";
import { coerceData, parseTemplate } from "@/lib/sheets/resolve";
import { CharacterSheetForm } from "./CharacterSheetForm";
import { getRecentRolls } from "./dice-actions";

export default async function PlayerFichePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const game = await getGameByToken(token);
  if (!game) notFound();

  const { player } = await requirePlayer(game.id, token);
  const system = await getSystemById(game.systemId);
  const template = parseTemplate(system?.config);
  const sheet = db
    .select()
    .from(characterSheets)
    .where(eq(characterSheets.playerId, player.id))
    .get();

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
          Ma fiche de personnage
        </h1>
        {!template || template.sections.length === 0 ? (
          <p className="mt-4 rounded-panel border-2 border-dashed border-iron p-6 text-center text-sm text-content-muted">
            Le MJ n&apos;a pas encore configuré la fiche de ce système de jeu.
            Reviens plus tard&nbsp;!
          </p>
        ) : (
          <CharacterSheetForm
            token={token}
            gameId={game.id}
            playerId={player.id}
            template={template}
            initialData={coerceData(template, sheet?.data)}
          />
        )}

        <div className="mt-6">
          <RollLog load={getRecentRolls.bind(null, token)} />
        </div>
      </main>
    </>
  );
}
