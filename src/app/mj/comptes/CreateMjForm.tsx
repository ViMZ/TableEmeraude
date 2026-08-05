"use client";

import { useActionState } from "react";
import { Button, Input } from "@/components/ui";
import { createMjAction, type ActionState } from "./actions";

const initial: ActionState = {};

/** Formulaire d'ajout d'un compte MJ (nom + mot de passe dédié). Réservé admin. */
export function CreateMjForm() {
  const [state, action, pending] = useActionState(createMjAction, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Input
          name="name"
          placeholder="Nom du MJ (ex. Alice)"
          autoComplete="off"
          className="min-w-[12rem] flex-1"
        />
        <Input
          name="password"
          type="password"
          placeholder="Mot de passe dédié"
          autoComplete="new-password"
          className="min-w-[12rem] flex-1"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Création…" : "Ajouter le compte"}
        </Button>
      </div>
      {state.error && <p className="text-sm text-red">{state.error}</p>}
      {state.ok && <p className="text-sm text-green">{state.ok}</p>}
    </form>
  );
}
