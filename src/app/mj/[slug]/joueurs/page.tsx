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
      emoji="👥"
      titre="Joueurs"
      description="Bientôt : la liste des profils joueurs créés sur ce JDR."
    />
  );
}
