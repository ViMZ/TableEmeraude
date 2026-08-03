"use client";

import { useActionState } from "react";
import { createSystem, type ActionState } from "@/app/mj/actions";
import { Button, Input } from "@/components/ui";

const initial: ActionState = {};

export function CreateSystemForm() {
  const [state, action, pending] = useActionState(createSystem, initial);

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <Input
          name="name"
          type="text"
          placeholder="Nom du système de jeu (ex. Les Ombres de Valombre)"
        />
        {state.error && (
          <p className="mt-1.5 text-sm font-medium text-red">{state.error}</p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Création…" : "Créer un système"}
      </Button>
    </form>
  );
}
