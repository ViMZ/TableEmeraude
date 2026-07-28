"use client";

import { useActionState } from "react";
import { mjLogin, type ActionState } from "@/app/mj/actions";

const initial: ActionState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(mjLogin, initial);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-content-muted"
        >
          Mot de passe MJ
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoFocus
          autoComplete="current-password"
          className="rounded-md border border-divider bg-base-900 px-3 py-2 text-content-strong outline-none focus:border-blurple"
        />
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
