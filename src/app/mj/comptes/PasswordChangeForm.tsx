"use client";

import { useActionState } from "react";
import { Button, Input } from "@/components/ui";
import type { ActionState } from "./actions";

const initial: ActionState = {};

/**
 * Formulaire de (ré)initialisation de mot de passe. `action` est passée en prop
 * (changement de son propre mot de passe, ou réinitialisation d'un autre compte
 * côté admin via `mjId` caché).
 */
export function PasswordChangeForm({
  action,
  mjId,
  submitLabel = "Changer le mot de passe",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  mjId?: string;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initial);
  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      {mjId && <input type="hidden" name="mjId" value={mjId} />}
      <Input
        name="password"
        type="password"
        placeholder="Nouveau mot de passe"
        autoComplete="new-password"
        className="w-56"
      />
      <Button type="submit" variant="secondary" size="sm" disabled={pending}>
        {pending ? "…" : submitLabel}
      </Button>
      {state.error && <p className="w-full text-sm text-red">{state.error}</p>}
      {state.ok && <p className="w-full text-sm text-green">{state.ok}</p>}
    </form>
  );
}
