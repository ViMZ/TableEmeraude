import { MjSectionStub } from "@/components/mj/MjSectionStub";

export default async function Page({
  params,
}: {
  params: Promise<{ systemSlug: string; sessionSlug: string }>;
}) {
  const { systemSlug, sessionSlug } = await params;
  return (
    <MjSectionStub
      systemSlug={systemSlug}
      sessionSlug={sessionSlug}
      emoji="👥"
      titre="Joueurs"
      description="Bientôt : la liste des profils joueurs créés sur cette session."
    />
  );
}
