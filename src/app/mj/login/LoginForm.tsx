"use client";

import { useActionState, useState } from "react";
import { mjLogin, type ActionState } from "@/app/mj/actions";

const initial: ActionState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(mjLogin, initial);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-content-muted"
        >
          Mot de passe MJ
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoFocus
            autoComplete="current-password"
            className="w-full rounded-md border border-divider bg-base-900 px-3 py-2 pr-11 text-content-strong outline-none focus:border-blurple"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={
              visible ? "Masquer le mot de passe" : "Afficher le mot de passe"
            }
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-content-muted transition-colors hover:text-content-strong"
          >
            {visible ? "Masquer" : "Afficher"}
          </button>
        </div>
      </div>

      {state.error && (
        <p className="text-sm font-medium text-red">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-blurple px-4 py-2.5 font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
