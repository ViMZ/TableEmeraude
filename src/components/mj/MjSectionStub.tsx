import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMj, getGameBySlug } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { EnConstruction } from "@/components/EnConstruction";

/** Gabarit temporaire d'une sous-section MJ non encore développée. */
export async function MjSectionStub({
  slug,
  emoji,
  titre,
  description,
}: {
  slug: string;
  emoji: string;
  titre: string;
  description: string;
}) {
  await requireMj();
  const game = await getGameBySlug(slug);
  if (!game) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Link
          href={`/mj/${game.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {game.name}
        </Link>
        <EnConstruction emoji={emoji} titre={titre} description={description} />
      </main>
    </>
  );
}
