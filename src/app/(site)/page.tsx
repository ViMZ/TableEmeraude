import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="flex flex-col items-center py-20 text-center md:py-28">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-divider bg-base-700 px-3 py-1 text-xs font-medium text-content-muted">
          <span className="h-2 w-2 rounded-full bg-green" />
          Votre table de jeu, en ligne
        </span>
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-content-strong md:text-6xl">
          Le QG de vos parties de{" "}
          <span className="text-blurple">JDR entre amis</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-content-muted">
          JDRoad rassemble vos cartes, vos fiches de personnage et vos notes de
          séance au même endroit — pensé pour votre système de jeu de rôle
          maison.
        </p>
        <div className="mt-9">
          <Link
            href="/mj"
            className="rounded-md bg-blurple px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active"
          >
            Accéder à l&apos;espace MJ
          </Link>
        </div>
      </section>

      {/* Deux rôles */}
      <section className="grid gap-5 pb-24 md:grid-cols-2">
        {/* Maître du Jeu */}
        <div className="flex flex-col rounded-xl border border-divider bg-base-700 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-base-500 text-2xl">
            🎲
          </div>
          <h2 className="mb-2 text-lg font-bold text-content-strong">
            Vous êtes Maître du Jeu ?
          </h2>
          <p className="flex-1 text-sm text-content-muted">
            Créez et configurez vos JDR : cartes, fiches et notes. Chaque partie
            a son espace isolé, et vous obtenez un lien unique à partager avec
            vos joueurs.
          </p>
          <Link
            href="/mj"
            className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-md bg-blurple px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active"
          >
            Ouvrir l&apos;espace MJ →
          </Link>
        </div>

        {/* Joueur */}
        <div className="flex flex-col rounded-xl border border-divider bg-base-700 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-base-500 text-2xl">
            🧙
          </div>
          <h2 className="mb-2 text-lg font-bold text-content-strong">
            Vous êtes joueur ?
          </h2>
          <p className="flex-1 text-sm text-content-muted">
            Utilisez le lien d&apos;invitation que votre MJ vous a envoyé. Vous y
            créerez votre espace (nom + mot de passe) pour retrouver votre fiche
            et les cartes débloquées.
          </p>
          <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-md bg-base-500/60 px-4 py-2 text-sm font-medium text-content-faint">
            🔗 Accès par lien d&apos;invitation
          </span>
        </div>
      </section>
    </div>
  );
}
