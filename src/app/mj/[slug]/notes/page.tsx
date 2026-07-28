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
      emoji="📝"
      titre="Notes de MJ"
      description="Bientôt : tes notes de préparation et de séance pour ce JDR."
    />
  );
}
