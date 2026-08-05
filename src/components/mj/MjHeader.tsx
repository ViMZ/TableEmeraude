import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui";
import { getCurrentMj } from "@/lib/auth/dal";
import { mjLogout } from "@/app/mj/actions";

/** En-tête de l'espace MJ (affiché sur les pages authentifiées). */
export async function MjHeader() {
  const me = await getCurrentMj();

  return (
    <header className="sticky top-0 z-50 border-b-2 border-iron bg-base-700 shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/mj" className="flex items-center hover:opacity-90">
          <Logo />
        </Link>
        <span className="rounded-control border border-torch/50 bg-torch/15 px-2 py-0.5 font-display text-xs font-semibold text-torch">
          Espace MJ
        </span>
        <div className="ml-auto flex items-center gap-1">
          {me && (
            <Link
              href="/mj/comptes"
              className="flex items-center gap-1.5 rounded-control px-2 py-1 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
              title={me.isAdmin ? "Gérer les comptes MJ" : "Mon compte"}
            >
              👤 <span className="font-medium">{me.name}</span>
              {me.isAdmin && (
                <span className="text-xs text-content-faint">· Comptes</span>
              )}
            </Link>
          )}
          <form action={mjLogout}>
            <Button variant="ghost" size="sm" type="submit">
              Déconnexion
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
