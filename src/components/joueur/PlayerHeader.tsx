import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PlayerNav } from "@/components/joueur/PlayerNav";
import { logoutPlayer } from "@/app/j/[token]/actions";

/** En-tête de l'espace joueur : logo, nom du JDR, profil et déconnexion. */
export function PlayerHeader({
  token,
  gameId,
  gameName,
  playerName,
}: {
  token: string;
  gameId: string;
  gameName: string;
  playerName: string;
}) {
  const logout = logoutPlayer.bind(null, token, gameId);

  return (
    <header className="sticky top-0 z-50 border-b border-divider bg-base-700">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href={`/j/${token}`} className="flex items-center hover:opacity-90">
          <Logo />
        </Link>
        <span className="hidden text-sm text-content-muted sm:inline">
          {gameName}
        </span>
        <div className="ml-auto flex items-center gap-3">
          <span className="rounded-md bg-base-500 px-2.5 py-1 text-sm font-semibold text-content-strong">
            {playerName}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
            >
              Déconnexion
            </button>
          </form>
        </div>
      </div>
      <PlayerNav token={token} />
    </header>
  );
}
