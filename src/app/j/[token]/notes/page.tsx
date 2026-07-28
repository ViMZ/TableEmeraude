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
      emoji="📝"
      titre="Mes notes"
      description="Bientôt : prends des notes sur tes séances de jeu."
    />
  );
}
