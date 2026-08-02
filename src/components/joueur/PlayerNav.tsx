"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { key: "", label: "Accueil" },
  { key: "fiche", label: "Ma fiche" },
  { key: "cartes", label: "Cartes" },
  { key: "notes", label: "Mes notes" },
  { key: "documents", label: "Documents" },
];

/** Onglets de navigation de l'espace joueur, avec surlignage de l'actif. */
export function PlayerNav({ token }: { token: string }) {
  const pathname = usePathname();
  const base = `/j/${token}`;

  return (
    <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4">
      {NAV.map((item) => {
        const href = item.key ? `${base}/${item.key}` : base;
        const active = item.key
          ? pathname === href || pathname.startsWith(`${href}/`)
          : pathname === base;

        return (
          <Link
            key={item.key}
            href={href}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 font-display text-sm font-medium tracking-wide transition-colors ${
              active
                ? "border-torch text-torch"
                : "border-transparent text-content-muted hover:text-content-strong"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
