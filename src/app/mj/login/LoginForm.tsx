"use client";

import { useActionState, useState } from "react";
import { mjLogin, type ActionState } from "@/app/mj/actions";
import { Button, Input } from "@/components/ui";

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
          <Input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoFocus
            autoComplete="current-password"
            className="pr-11"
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

      <Button type="submit" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
