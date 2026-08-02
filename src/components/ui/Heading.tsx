import { cx } from "./cx";

type Level = 1 | 2 | 3;

const sizes: Record<Level, string> = {
  1: "text-3xl md:text-4xl",
  2: "text-xl",
  3: "text-base",
};

/** Classe d'un titre gravé (Cinzel). */
export function titleClass(level: Level = 2, className?: string): string {
  return cx(
    "font-display font-bold tracking-tight text-content-strong",
    sizes[level],
    className,
  );
}

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement> & {
  level?: Level;
};

/** Titre en capitales gravées (Cinzel). */
export function Heading({ level = 2, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as "h1" | "h2" | "h3";
  return <Tag className={titleClass(level, className)} {...props} />;
}
