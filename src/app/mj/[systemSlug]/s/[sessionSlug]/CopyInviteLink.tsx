"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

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
        className="flex-1 truncate rounded-control border border-iron bg-base-900 px-3 py-2.5 text-sm text-content shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]"
      >
        {url}
      </code>
      <Button type="button" variant="secondary" onClick={copy}>
        {copied ? "Copié ✓" : "Copier le lien"}
      </Button>
    </div>
  );
}
