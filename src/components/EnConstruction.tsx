type EnConstructionProps = {
  emoji: string;
  titre: string;
  description: string;
};

/** Bloc placeholder affiché sur les sections dont la page reste à concevoir. */
export function EnConstruction({ emoji, titre, description }: EnConstructionProps) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-panel bg-base-500 text-4xl">
        {emoji}
      </div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-content-strong">
        {titre}
      </h1>
      <p className="mt-4 text-content-muted">{description}</p>
      <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-iron bg-base-700 px-4 py-1.5 text-sm font-medium text-content-faint">
        <span className="h-2 w-2 rounded-full bg-yellow" />
        Page en construction
      </span>
    </div>
  );
}
