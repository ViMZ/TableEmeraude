import type { Metadata } from "next";
import { EnConstruction } from "@/components/EnConstruction";

export const metadata: Metadata = { title: "Notes" };

export default function NotesPage() {
  return (
    <EnConstruction
      emoji="📝"
      titre="Prises de notes"
      description="Bientôt : gardez la trace des événements, PNJ et rebondissements, séance après séance."
    />
  );
}
