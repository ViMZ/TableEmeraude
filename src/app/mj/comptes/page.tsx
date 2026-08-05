import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentMj } from "@/lib/auth/dal";
import { MjHeader } from "@/components/mj/MjHeader";
import { ConfirmDeleteButton } from "@/components/ConfirmDeleteButton";
import { Badge, Panel } from "@/components/ui";
import { listMjAccounts } from "@/lib/mj/store";
import { formatDate } from "@/lib/dates";
import { CreateMjForm } from "./CreateMjForm";
import { PasswordChangeForm } from "./PasswordChangeForm";
import {
  changeMyPasswordAction,
  deleteMjAction,
  resetPasswordAction,
} from "./actions";

export const metadata: Metadata = { title: "Comptes MJ" };

export default async function ComptesPage() {
  const me = await getCurrentMj();
  if (!me) redirect("/mj/login");

  const accounts = me.isAdmin ? listMjAccounts() : [];

  return (
    <>
      <MjHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link
          href="/mj"
          className="text-sm text-content-muted hover:text-content-strong"
        >
          ← Mes systèmes
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-content-strong">
          {me.isAdmin ? "Comptes MJ" : "Mon compte"}
        </h1>

        {/* Mon mot de passe (tout MJ). */}
        <Panel className="mt-6 p-5">
          <h2 className="font-display text-sm font-semibold text-content-strong">
            Mon mot de passe — {me.name}
          </h2>
          <p className="mb-3 mt-1 text-sm text-content-muted">
            Ton mot de passe te sert aussi d&apos;identifiant : il doit rester
            unique parmi les comptes.
          </p>
          <PasswordChangeForm action={changeMyPasswordAction} />
        </Panel>

        {me.isAdmin && (
          <>
            <Panel className="mt-6 p-5">
              <h2 className="mb-3 font-display text-sm font-semibold text-content-strong">
                Ajouter un MJ
              </h2>
              <CreateMjForm />
            </Panel>

            <h2 className="mt-8 font-display font-bold text-content-strong">
              Tous les comptes
            </h2>
            <ul className="mt-3 flex flex-col gap-3">
              {accounts.map((a) => (
                <li key={a.id}>
                  <Panel className="p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-iron bg-base-500 font-display text-base font-bold text-content-strong">
                        {a.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-content-strong">
                            {a.name}
                          </span>
                          {a.isAdmin && <Badge tone="torch">admin</Badge>}
                          {a.id === me.id && <Badge>toi</Badge>}
                        </div>
                        <div className="mt-0.5 text-xs text-content-faint">
                          {a.systemCount}{" "}
                          {a.systemCount > 1 ? "systèmes" : "système"} · créé le{" "}
                          {formatDate(a.createdAt)}
                        </div>
                      </div>
                      {!a.isAdmin && a.id !== me.id && (
                        <ConfirmDeleteButton
                          action={deleteMjAction.bind(null, a.id)}
                          confirmLabel={`Supprimer le compte « ${a.name} » ? Tous ses systèmes, sessions, fiches, notes et jets seront définitivement effacés.`}
                        >
                          🗑 Supprimer
                        </ConfirmDeleteButton>
                      )}
                    </div>
                    <div className="mt-3 border-t border-divider pt-3">
                      <PasswordChangeForm
                        action={resetPasswordAction}
                        mjId={a.id}
                        submitLabel="Réinitialiser le mot de passe"
                      />
                    </div>
                  </Panel>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
