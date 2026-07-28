import type { Metadata } from "next";
import { EnConstruction } from "@/components/EnConstruction";

export const metadata: Metadata = { title: "Cartes" };

export default function CartesPage() {
  return (
    <EnConstruction
      emoji="🗺️"
      titre="Cartes"
      description="Bientôt : préparez et affichez les cartes de vos donjons, régions et lieux clés de la campagne."
    />
  );
}
