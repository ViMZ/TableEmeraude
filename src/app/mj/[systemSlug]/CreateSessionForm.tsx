"use client";

import { useActionState } from "react";
import { createSession, type ActionState } from "./actions";
import { Button, Input } from "@/components/ui";

const initial: ActionState = {};

export function CreateSessionForm({ systemSlug }: { systemSlug: string }) {
  const action = createSession.bind(null, systemSlug);
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
    >
      <div className="flex-1">
        <Input
          name="name"
          type="text"
          placeholder="Nom de la session (ex. Campagne du jeudi)"
        />
        {state.error && (
          <p className="mt-1.5 text-sm font-medium text-red">{state.error}</p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Création…" : "Créer une session"}
      </Button>
    </form>
  );
}
