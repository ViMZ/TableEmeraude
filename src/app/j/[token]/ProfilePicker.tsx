"use client";

import { useActionState, useState } from "react";
import { Button, Input, panelClass } from "@/components/ui";
import {
  createPlayer,
  loginPlayer,
  type PlayerActionState,
} from "./actions";

type PlayerLite = { id: string; name: string };

const initial: PlayerActionState = {};

/** Formulaire de reconnexion à un profil existant. */
function ReconnectForm({
  token,
  player,
  onCancel,
}: {
  token: string;
  player: PlayerLite;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(loginPlayer, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <p className="text-sm text-content-muted">
        Reconnexion à l&apos;espace{" "}
        <span className="font-semibold text-content-strong">{player.name}</span>
      </p>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="playerId" value={player.id} />
      <Input
        name="password"
        type="password"
        autoFocus
        placeholder="Mot de passe"
        autoComplete="current-password"
      />
      {state.error && (
        <p className="text-sm font-medium text-red">{state.error}</p>
      )}
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Connexion…" : "Se connecter"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Retour
        </Button>
      </div>
    </form>
  );
}

/** Formulaire de création d'un nouvel espace joueur. */
function CreateSpaceForm({
  token,
  onCancel,
}: {
  token: string;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(createPlayer, initial);
  return (
    <form action={action} className="flex flex-col gap-3">
      <p className="text-sm text-content-muted">Crée ton espace</p>
      <input type="hidden" name="token" value={token} />
      <Input
        name="name"
        type="text"
        autoFocus
        placeholder="Ton nom (ex. Maxence)"
      />
      <Input
        name="password"
        type="password"
        placeholder="Choisis un mot de passe"
        autoComplete="new-password"
      />
      {state.error && (
        <p className="text-sm font-medium text-red">{state.error}</p>
      )}
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Création…" : "Créer mon espace"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Retour
        </Button>
      </div>
    </form>
  );
}

type Selection = { mode: "login"; player: PlayerLite } | { mode: "create" };

export function ProfilePicker({
  token,
  players,
}: {
  token: string;
  players: PlayerLite[];
}) {
  const [selection, setSelection] = useState<Selection | null>(null);

  if (selection) {
    return (
      <div className={panelClass({ className: "p-6" })}>
        {selection.mode === "login" ? (
          <ReconnectForm
            token={token}
            player={selection.player}
            onCancel={() => setSelection(null)}
          />
        ) : (
          <CreateSpaceForm token={token} onCancel={() => setSelection(null)} />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {players.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {players.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setSelection({ mode: "login", player: p })}
                className={panelClass({
                  interactive: true,
                  className:
                    "flex w-full items-center gap-3 p-4 text-left",
                })}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-torch/40 bg-torch/20 font-display font-bold text-torch">
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="font-semibold text-content-strong">
                  {p.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setSelection({ mode: "create" })}
        className="flex items-center justify-center gap-2 rounded-panel border-2 border-dashed border-iron p-4 font-display font-semibold text-content-muted transition-colors hover:border-torch hover:text-content-strong"
      >
        + Créer mon espace
      </button>
    </div>
  );
}
