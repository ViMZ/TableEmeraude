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
      emoji="🗺️"
      titre="Cartes"
      description="Bientôt : consulte les cartes que le MJ a débloquées."
    />
  );
}
