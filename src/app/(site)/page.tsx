import Link from "next/link";

/** Sections principales de l'application, à concevoir ensemble par la suite. */
const FEATURES = [
  {
    href: "/cartes",
    emoji: "🗺️",
    title: "Cartes",
    description:
      "Préparez et affichez les cartes de vos donjons, régions et lieux clés de la campagne.",
  },
  {
    href: "/fiches",
    emoji: "🧙",
    title: "Fiches de personnage",
    description:
      "Créez et gérez les fiches perso adaptées à votre système de JDR maison.",
  },
  {
    href: "/notes",
    emoji: "📝",
    title: "Prises de notes",
    description:
      "Gardez la trace des événements, PNJ et rebondissements, séance après séance.",
  },
];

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
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-blurple px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active"
          >
            Commencer une partie
          </button>
          <Link
            href="/cartes"
            className="rounded-md bg-base-500 px-6 py-3 text-base font-semibold text-content-strong transition-colors hover:bg-base-400"
          >
            Explorer les outils
          </Link>
        </div>
      </section>

      {/* Cartes de fonctionnalités */}
      <section className="grid gap-5 pb-24 md:grid-cols-3">
        {FEATURES.map((feature) => (
          <Link
            key={feature.href}
            href={feature.href}
            className="group rounded-xl border border-divider bg-base-700 p-6 transition-colors hover:border-blurple hover:bg-base-500/60"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-base-500 text-2xl">
              {feature.emoji}
            </div>
            <h2 className="mb-2 text-lg font-bold text-content-strong">
              {feature.title}
            </h2>
            <p className="text-sm text-content-muted">{feature.description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blurple opacity-0 transition-opacity group-hover:opacity-100">
              Ouvrir →
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
