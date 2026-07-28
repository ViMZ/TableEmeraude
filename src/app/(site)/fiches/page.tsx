import type { Metadata } from "next";
import { EnConstruction } from "@/components/EnConstruction";

export const metadata: Metadata = { title: "Fiches de personnage" };

export default function FichesPage() {
  return (
    <EnConstruction
      emoji="🧙"
      titre="Fiches de personnage"
      description="Bientôt : créez et gérez les fiches perso adaptées à votre système de JDR maison."
    />
  );
}
