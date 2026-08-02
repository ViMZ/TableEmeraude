import { cx } from "./cx";

/** Classe d'un panneau de pierre encadré, réutilisable sur `<Link>`/`<a>`/`<section>`. */
export function panelClass(opts?: {
  interactive?: boolean;
  corners?: boolean;
  className?: string;
}): string {
  const { interactive, corners, className } = opts ?? {};
  return cx(
    "frame rounded-panel border-2 border-iron bg-base-700",
    interactive &&
      "transition-colors hover:border-torch/70 hover:bg-base-500/60",
    corners && "corners",
    className,
  );
}

type PanelProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Survol « doré » + fond éclairci (cartes cliquables). */
  interactive?: boolean;
  /** Équerres de ferronnerie aux coins. */
  corners?: boolean;
};

/** Panneau de pierre encadré de fer, avec relief gravé. */
export function Panel({
  interactive,
  corners,
  className,
  ...props
}: PanelProps) {
  return (
    <div className={panelClass({ interactive, corners, className })} {...props} />
  );
}
