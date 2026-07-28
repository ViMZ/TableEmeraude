import Link from "next/link";
import { Logo } from "./Logo";

/** Barre de navigation du site public : logo + accès à l'espace MJ. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-divider bg-base-700/95 backdrop-blur supports-[backdrop-filter]:bg-base-700/80">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-90"
        >
          <Logo />
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/mj"
            className="rounded-md bg-blurple px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active"
          >
            Espace MJ
          </Link>
        </div>
      </nav>
    </header>
  );
}
