import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMj, getSystemBySlug, getSessionBySlug } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { EnConstruction } from "@/components/EnConstruction";

/** Gabarit temporaire d'une sous-section de SESSION non encore développée. */
export async function MjSectionStub({
  systemSlug,
  sessionSlug,
  emoji,
  titre,
  description,
}: {
  systemSlug: string;
  sessionSlug: string;
  emoji: string;
  titre: string;
  description: string;
}) {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) notFound();
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) notFound();

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Link
          href={`/mj/${system.slug}/s/${session.slug}`}
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← {session.name}
        </Link>
        <EnConstruction emoji={emoji} titre={titre} description={description} />
      </main>
    </>
  );
}
