import { PlayerSectionStub } from "@/components/joueur/PlayerSectionStub";

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <PlayerSectionStub
      token={token}
      emoji="🧙"
      titre="Ma fiche de personnage"
      description="Bientôt : édite ta fiche de personnage adaptée à ce JDR."
    />
  );
}
