import { notFound } from "next/navigation";
import { getGameByToken, requirePlayer } from "@/lib/auth/dal";
import { PlayerHeader } from "@/components/joueur/PlayerHeader";
import { NotesManager } from "@/components/notes/NotesManager";
import { listNotes } from "@/lib/notes/store";
import {
  createPlayerNote,
  deletePlayerNote,
  updatePlayerNote,
} from "./actions";

export default async function PlayerNotesPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const game = await getGameByToken(token);
  if (!game) notFound();

  const { player } = await requirePlayer(game.id, token);
  const notes = listNotes(game.id, player.id);

  return (
    <>
      <PlayerHeader
        token={token}
        gameId={game.id}
        gameName={game.name}
        playerName={player.name}
      />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="font-display text-2xl font-bold text-content-strong">Mes notes</h1>
        <p className="mt-1 text-sm text-content-muted">
          Tes notes de séance, privées. Toi seul(e) peux les voir.
        </p>
        <NotesManager
          initialNotes={notes}
          emptyLabel="Crée ta première note."
          actions={{
            create: createPlayerNote.bind(null, token),
            update: updatePlayerNote.bind(null, token),
            remove: deletePlayerNote.bind(null, token),
          }}
        />
      </main>
    </>
  );
}
