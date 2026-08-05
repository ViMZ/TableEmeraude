type LogoProps = {
  /** Taille de l'icône (px). Le texte s'adapte autour. */
  size?: number;
  /** Afficher le nom « La Table d'Émeraude » à côté de l'icône. */
  withWordmark?: boolean;
  className?: string;
};

/**
 * Logo de La Table d'Émeraude : une émeraude taille à degrés (emerald cut),
 * facettée, avec un éclat de flambeau — clin d'œil au thème « Donjon aux torches ».
 */
export function Logo({ size = 32, withWordmark = true, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Logo La Table d'Émeraude"
        className="shrink-0"
      >
        {/* Toutes les teintes dérivent du token --color-emerald (charte). */}
        <defs>
          <linearGradient id="emeraude-body" x1="24" y1="7" x2="24" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="color-mix(in srgb, var(--color-emerald) 90%, white 10%)" />
            <stop offset="50%" stopColor="color-mix(in srgb, var(--color-emerald) 60%, black 40%)" />
            <stop offset="100%" stopColor="color-mix(in srgb, var(--color-emerald) 30%, black 70%)" />
          </linearGradient>
        </defs>

        {/* Corps de la gemme : octogone taille à degrés */}
        <path
          d="M17 7 31 7 37 13 37 35 31 41 17 41 11 35 11 13Z"
          fill="url(#emeraude-body)"
          stroke="color-mix(in srgb, var(--color-emerald) 22%, black 78%)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />

        {/* Table centrale (facette supérieure plane) */}
        <path
          d="M20 13 28 13 32 17 32 31 28 35 20 35 16 31 16 17Z"
          fill="color-mix(in srgb, var(--color-emerald) 65%, white 35%)"
          fillOpacity="0.42"
        />

        {/* Facettes de couronne : arêtes reliant la ceinture à la table */}
        <path
          d="M17 7 20 13M31 7 28 13M37 13 32 17M37 35 32 31M31 41 28 35M17 41 20 35M11 35 16 31M11 13 16 17"
          stroke="color-mix(in srgb, var(--color-emerald) 50%, white 50%)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Éclat de flambeau reflété sur la gemme */}
        <path
          d="M21 16 22 18.5 24.5 19.5 22 20.5 21 23 20 20.5 17.5 19.5 20 18.5Z"
          fill="var(--color-torch-glow)"
          opacity="0.85"
        />
      </svg>
      {withWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-content-strong">
          La Table d&apos;<span className="text-emerald">Émeraude</span>
        </span>
      )}
    </span>
  );
}
