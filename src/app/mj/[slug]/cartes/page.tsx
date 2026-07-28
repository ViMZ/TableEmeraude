import { MjSectionStub } from "@/components/mj/MjSectionStub";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <MjSectionStub
      slug={slug}
      emoji="🗺️"
      titre="Cartes"
      description="Bientôt : upload des cartes et (dé)verrouillage pour les joueurs."
    />
  );
}
