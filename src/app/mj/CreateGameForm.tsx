"use client";

import { useActionState } from "react";
import { createGame, type ActionState } from "@/app/mj/actions";

const initial: ActionState = {};

export function CreateGameForm() {
  const [state, action, pending] = useActionState(createGame, initial);

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="flex-1">
        <input
          name="name"
          type="text"
          placeholder="Nom du nouveau JDR (ex. Les Ombres de Valombre)"
          className="w-full rounded-md border border-divider bg-base-900 px-3 py-2.5 text-content-strong outline-none focus:border-blurple"
        />
        {state.error && (
          <p className="mt-1.5 text-sm font-medium text-red">{state.error}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-blurple px-5 py-2.5 font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active disabled:opacity-60"
      >
        {pending ? "Création…" : "Créer un JDR"}
      </button>
    </form>
  );
}
