import { cx } from "./cx";

export type BadgeTone = "bronze" | "torch" | "green" | "red";

const tones: Record<BadgeTone, string> = {
  bronze: "border-bronze/50 bg-base-900/40 text-content-muted",
  torch: "border-torch/50 bg-torch/15 text-torch",
  green: "border-green/50 bg-green/15 text-green",
  red: "border-red/50 bg-red/15 text-red",
};

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
};

/** Petite pastille cerclée de bronze. */
export function Badge({ tone = "bronze", className, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-control border px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
