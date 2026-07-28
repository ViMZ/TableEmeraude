import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { getMjSession } from "@/lib/auth/dal";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Connexion MJ" };

export default async function MjLoginPage() {
  // Déjà connecté ? On file au tableau de bord.
  if (await getMjSession()) redirect("/mj");

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-xl border border-divider bg-base-700 p-8">
        <div className="mb-6 flex justify-center">
          <Logo size={40} />
        </div>
        <h1 className="mb-1 text-center text-xl font-bold text-content-strong">
          Espace Maître du Jeu
        </h1>
        <p className="mb-6 text-center text-sm text-content-muted">
          Accès réservé. Renseigne le mot de passe MJ.
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
