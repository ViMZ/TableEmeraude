type LogoProps = {
  /** Taille de l'icône (px). Le texte s'adapte autour. */
  size?: number;
  /** Afficher le nom « JDRoad » à côté de l'icône. */
  withWordmark?: boolean;
  className?: string;
};

/**
 * Logo de JDRoad : un dé à 20 faces (D20) traversé par une route,
 * clin d'œil au JDR et au jeu de mots « road ».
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
        aria-label="Logo JDRoad"
        className="shrink-0"
      >
        {/* Contour du D20 */}
        <path
          d="M24 3 42.5 13.5v21L24 45 5.5 34.5v-21L24 3Z"
          fill="var(--color-torch)"
        />
        <path
          d="M24 3 42.5 13.5v21L24 45 5.5 34.5v-21L24 3Z"
          stroke="var(--color-torch-active)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Facettes internes du dé */}
        <path
          d="M24 3 14 17h20L24 3Zm-10 14L5.5 13.5M14 17l-8.5 8M14 17l10 6 10-6M14 17v14l10 6 10-6V17M34 17l8.5-3.5M34 17l8.5 8M24 23v14"
          stroke="var(--color-torch-active)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* La « route » : ligne pointillée centrale claire */}
        <path
          d="M14 34 34 14"
          stroke="var(--color-content-strong)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="0.1 5"
        />
      </svg>
      {withWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-content-strong">
          JD<span className="text-torch">Road</span>
        </span>
      )}
    </span>
  );
}
