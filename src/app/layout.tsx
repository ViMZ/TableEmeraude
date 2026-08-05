import type { Metadata } from "next";
import { Cinzel, EB_Garamond, Geist_Mono } from "next/font/google";
import "./globals.css";

// Capitales gravées pour les titres et labels — l'âme « donjon » de la DA.
const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],
});

// Serif classique et très lisible pour le corps de texte.
const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
});

// Conservé pour les chiffres de dés (tabular-nums) et les blocs de code.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "La Table d'Émeraude — Le repaire de vos parties de jeu de rôle",
    template: "%s · La Table d'Émeraude",
  },
  description:
    "La Table d'Émeraude : cartes, fiches de personnage et prises de notes pour vos parties de jeu de rôle entre amis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${cinzel.variable} ${garamond.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
