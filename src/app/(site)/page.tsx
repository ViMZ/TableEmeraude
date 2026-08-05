import Link from "next/link";
import { Panel, buttonClass, Badge } from "@/components/ui";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="flex flex-col items-center py-20 text-center md:py-28">
        <Badge tone="green" className="mb-5">
          <span className="h-2 w-2 rounded-full bg-green" />
          Votre table de jeu, en ligne
        </Badge>
        <h1 className="max-w-3xl font-display text-4xl font-bold tracking-tight text-content-strong md:text-6xl">
          Le repaire de vos parties de{" "}
          <span className="text-torch">jeu de rôle entre amis</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-content-muted">
          La Table d&apos;Émeraude rassemble vos cartes, vos fiches de
          personnage et vos notes de
          séance au même endroit — pensé pour votre système de jeu de rôle
          maison.
        </p>
        <div className="mt-9">
          <Link href="/mj" className={buttonClass({ size: "lg" })}>
            Accéder à l&apos;espace MJ
          </Link>
        </div>
      </section>

      {/* Deux rôles */}
      <section className="grid gap-5 pb-24 md:grid-cols-2">
        {/* Maître du Jeu */}
        <Panel corners className="flex flex-col p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-control border border-iron bg-base-500 text-2xl">
            🎲
          </div>
          <h2 className="mb-2 font-display text-lg font-bold text-content-strong">
            Vous êtes Maître du Jeu ?
          </h2>
          <p className="flex-1 text-content-muted">
            Créez vos systèmes de jeu (règles, gabarit, cartes, documents), puis
            ouvrez-y des sessions. Chaque session a son espace isolé et son lien
            unique à partager avec vos joueurs.
          </p>
          <Link
            href="/mj"
            className={buttonClass({ size: "sm", className: "mt-5 w-fit" })}
          >
            Ouvrir l&apos;espace MJ →
          </Link>
        </Panel>

        {/* Joueur */}
        <Panel corners className="flex flex-col p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-control border border-iron bg-base-500 text-2xl">
            🧙
          </div>
          <h2 className="mb-2 font-display text-lg font-bold text-content-strong">
            Vous êtes joueur ?
          </h2>
          <p className="flex-1 text-content-muted">
            Utilisez le lien d&apos;invitation que votre MJ vous a envoyé. Vous y
            créerez votre espace (nom + mot de passe) pour retrouver votre fiche
            et les cartes débloquées.
          </p>
          <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-control border border-iron bg-base-900/50 px-4 py-2 text-sm font-medium text-content-faint">
            🔗 Accès par lien d&apos;invitation
          </span>
        </Panel>
      </section>
    </div>
  );
}
