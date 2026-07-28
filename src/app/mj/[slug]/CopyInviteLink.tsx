"use client";

import { useState } from "react";

/** Affiche le lien joueurs complet et propose de le copier. */
export function CopyInviteLink({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);

  // Lu au rendu client ; côté serveur on affiche le chemin relatif.
  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/j/${token}`
      : `/j/${token}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard indisponible : l'utilisateur peut copier à la main */
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <code
        suppressHydrationWarning
        className="flex-1 truncate rounded-md border border-divider bg-base-900 px-3 py-2.5 text-sm text-content"
      >
        {url}
      </code>
      <button
        type="button"
        onClick={copy}
        className="rounded-md bg-base-500 px-4 py-2.5 text-sm font-semibold text-content-strong transition-colors hover:bg-base-400"
      >
        {copied ? "Copié ✓" : "Copier le lien"}
      </button>
    </div>
  );
}
