import { cx } from "./cx";

type EmptyStateProps = React.HTMLAttributes<HTMLDivElement> & {
  icon?: React.ReactNode;
  title?: React.ReactNode;
};

/** Bloc « rien à afficher » : cadre gravé en pointillés, ton parchemin fané. */
export function EmptyState({
  icon,
  title,
  className,
  children,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        "rounded-panel border-2 border-dashed border-iron bg-base-800/40 px-6 py-10 text-center text-content-faint",
        className,
      )}
      {...props}
    >
      {icon != null && <div className="mb-3 text-3xl opacity-80">{icon}</div>}
      {title != null && (
        <p className="font-display font-semibold text-content-muted">{title}</p>
      )}
      {children != null && <div className="mt-1 text-sm">{children}</div>}
    </div>
  );
}
