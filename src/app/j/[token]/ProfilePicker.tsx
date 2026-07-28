"use client";

import { useActionState, useState } from "react";
import {
  createPlayer,
  loginPlayer,
  type PlayerActionState,
} from "./actions";

type PlayerLite = { id: string; name: string };

const initial: PlayerActionState = {};

const fieldClass =
  "w-full rounded-md border border-divider bg-base-900 px-3 py-2 text-content-strong outline-none focus:border-blurple";
const primaryBtn =
  "rounded-md bg-blurple px-4 py-2 font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active disabled:opacity-60";
const ghostBtn =
  "rounded-md px-3 py-2 text-sm font-medium text-content-muted hover:text-content-strong";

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
      <input
        name="password"
        type="password"
        autoFocus
        placeholder="Mot de passe"
        autoComplete="current-password"
        className={fieldClass}
      />
      {state.error && (
        <p className="text-sm font-medium text-red">{state.error}</p>
      )}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Connexion…" : "Se connecter"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn}>
          Retour
        </button>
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
      <input
        name="name"
        type="text"
        autoFocus
        placeholder="Ton nom (ex. Maxence)"
        className={fieldClass}
      />
      <input
        name="password"
        type="password"
        placeholder="Choisis un mot de passe"
        autoComplete="new-password"
        className={fieldClass}
      />
      {state.error && (
        <p className="text-sm font-medium text-red">{state.error}</p>
      )}
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Création…" : "Créer mon espace"}
        </button>
        <button type="button" onClick={onCancel} className={ghostBtn}>
          Retour
        </button>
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
      <div className="rounded-xl border border-divider bg-base-700 p-6">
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
                className="flex w-full items-center gap-3 rounded-xl border border-divider bg-base-700 p-4 text-left transition-colors hover:border-blurple hover:bg-base-500/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blurple/20 font-bold text-blurple">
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
        className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-divider p-4 font-semibold text-content-muted transition-colors hover:border-blurple hover:text-content-strong"
      >
        + Créer mon espace
      </button>
    </div>
  );
}
