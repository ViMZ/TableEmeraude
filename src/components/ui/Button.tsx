import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-1.5 font-display font-semibold tracking-wide transition-colors " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-torch-glow/60 " +
  "disabled:opacity-60 disabled:pointer-events-none";

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

const variants: Record<ButtonVariant, string> = {
  // Plaque de torche gravée : or/ambre, texte sombre pour le contraste.
  primary: "plate bg-torch text-base-900 hover:bg-torch-hover",
  // Plaque de fer.
  secondary: "plate bg-base-500 text-content-strong hover:bg-base-400",
  // Sans cadre, révélé au survol.
  ghost:
    "rounded-control px-3 py-1.5 text-content-muted hover:bg-base-500/60 hover:text-content-strong",
  // Oxblood, pour les actions destructrices.
  danger: "plate bg-red text-content-strong hover:brightness-110",
};

/** Classe d'un bouton, réutilisable sur un `<Link>`/`<a>` médiéval. */
export function buttonClass(opts?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}): string {
  const { variant = "primary", size = "md", className } = opts ?? {};
  // Le variant `ghost` porte son propre padding (pas de plaque).
  const withSize = variant === "ghost" ? "" : sizes[size];
  return cx(base, withSize, variants[variant], className);
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Bouton en plaque gravée. Utiliser `buttonClass` pour le même style sur un lien. */
export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      {...props}
    />
  );
}
