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
      emoji="🧙"
      titre="Fiches de personnage"
      description="Bientôt : consultation et gestion des fiches des joueurs."
    />
  );
}
