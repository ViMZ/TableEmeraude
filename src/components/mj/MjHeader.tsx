import Link from "next/link";
import { Logo } from "@/components/Logo";
import { mjLogout } from "@/app/mj/actions";

/** En-tête de l'espace MJ (affiché sur les pages authentifiées). */
export function MjHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-divider bg-base-700">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href="/mj" className="flex items-center hover:opacity-90">
          <Logo />
        </Link>
        <span className="rounded-md bg-blurple/15 px-2 py-0.5 text-xs font-semibold text-blurple">
          Espace MJ
        </span>
        <form action={mjLogout} className="ml-auto">
          <button
            type="submit"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong"
          >
            Déconnexion
          </button>
        </form>
      </div>
    </header>
  );
}
