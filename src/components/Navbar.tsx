"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";

/** Liens de navigation principaux. À enrichir au fur et à mesure des pages. */
const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/cartes", label: "Cartes" },
  { href: "/fiches", label: "Fiches perso" },
  { href: "/notes", label: "Notes" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-divider bg-base-700/95 backdrop-blur supports-[backdrop-filter]:bg-base-700/80">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-90"
        >
          <Logo />
        </Link>

        {/* Liens (bureau) */}
        <ul className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-base-500 text-content-strong"
                    : "text-content-muted hover:bg-base-500/60 hover:text-content-strong"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Actions (droite) */}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="hidden rounded-md bg-blurple px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active md:inline-flex"
          >
            Nouvelle partie
          </button>

          {/* Bouton menu (mobile) */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Ouvrir le menu"
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-content-muted hover:bg-base-500/60 hover:text-content-strong md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              {open ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Menu déroulant (mobile) */}
      {open && (
        <div className="border-t border-divider bg-base-700 md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-base-500 text-content-strong"
                      : "text-content-muted hover:bg-base-500/60 hover:text-content-strong"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-1">
              <button
                type="button"
                className="w-full rounded-md bg-blurple px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active"
              >
                Nouvelle partie
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
