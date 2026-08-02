"use client";

import { useActionState } from "react";
import { createGame, type ActionState } from "@/app/mj/actions";
import { Button, Input } from "@/components/ui";

const initial: ActionState = {};

export function CreateGameForm() {
  const [state, action, pending] = useActionState(createGame, initial);

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <Input
          name="name"
          type="text"
          placeholder="Nom du nouveau JDR (ex. Les Ombres de Valombre)"
        />
        {state.error && (
          <p className="mt-1.5 text-sm font-medium text-red">{state.error}</p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Création…" : "Créer un JDR"}
      </Button>
    </form>
  );
}
