"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { DiceSelect } from "@/components/dice/DiceSelect";
import { OpSelect } from "@/components/dice/OpSelect";
import { RollButton } from "@/components/dice/RollButton";
import { DiceTrayProvider } from "@/components/dice/DiceTray";
import {
  resolveOverride,
  type CompareOp,
  type DiceType,
  type RollMod,
} from "@/lib/dice";
import type {
  AptitudeItem,
  AptitudesData,
  AptitudesSection,
  ArmeItem,
  ArmesData,
  ArmureItem,
  ArmuresData,
  AttributsData,
  AttributsSection,
  InfoValue,
  InformationsData,
  InformationsSection,
  InventaireData,
  InventaireItem,
  JaugeData,
  JaugesSection,
  ModificateurItem,
  ModificateursData,
  ModificateursSection,
  Section,
  SectionData,
  SheetData,
  SheetTemplate,
} from "@/lib/sheets/types";
import { activeModifiers } from "@/lib/sheets/modifiers";
import { EmojiPicker } from "@/components/EmojiPicker";
import { CollapsibleSection } from "@/components/CollapsibleSection";
import { Button, Toggle } from "@/components/ui";
import { MAP_ACCEPT_ATTR } from "@/lib/maps/constants";
import { saveCharacterSheet } from "./actions";
import { rollDice } from "./dice-actions";
import { deleteCharacterImage, uploadCharacterImage } from "./image-actions";

const smallField =
  "rounded-control border border-iron bg-base-900 px-2 py-1.5 text-sm text-content-strong shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] outline-none transition-colors placeholder:text-content-faint focus:border-torch";
// Champ de valeur numérique (stat du personnage) : centré (via globals.css) et
// un peu plus grand/gras que les champs de saisie ordinaires.
const numValueField = `${smallField} text-base font-semibold`;
const iconBtn =
  "rounded-control px-2 py-1 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong";
const addRowBtn =
  "flex items-center gap-1.5 rounded-control border border-dashed border-iron px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:border-torch hover:text-content-strong";

const uid = () => crypto.randomUUID();

function num(value: string): number {
  const n = Number(value);
  return value !== "" && Number.isFinite(n) ? n : 0;
}

type AttrOption = { id: string; name: string };

type RollResult = { result: number; success: boolean | null };
type RollFn = (
  label: string,
  dice: DiceType,
  op: CompareOp | null,
  threshold: number,
  /** Détail des modificateurs fondus dans le seuil (jets d'attribut). */
  mods?: RollMod[],
) => Promise<RollResult | null>;

/**
 * Réglages de jet d'un élément : dé, opérateur de condition, seuil (si éditable
 * — sinon le seuil est la valeur de l'élément) et bouton de lancer.
 */
function ElementRoll({
  dice,
  op,
  threshold,
  onDice,
  onOp,
  onThreshold,
  label,
  roll,
  mods,
}: {
  dice: DiceType | null;
  op: CompareOp | null;
  threshold: number;
  onDice: (d: DiceType | null) => void;
  onOp: (o: CompareOp | null) => void;
  /** Fourni → seuil fixe éditable ; absent → seuil = valeur de l'élément. */
  onThreshold?: (n: number) => void;
  label: string;
  roll: RollFn;
  /** Modificateurs appliqués (jets d'attribut) ; à journaliser. */
  mods?: RollMod[];
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {/* Réglages : petits contrôles groupés (dé · condition · seuil). */}
      <span className="inline-flex items-center gap-1 rounded-control border border-divider bg-base-900/40 px-1.5 py-1">
        <DiceSelect value={dice} onChange={onDice} />
        <OpSelect value={op} onChange={onOp} />
        {onThreshold && op && (
          <input
            type="number"
            value={threshold}
            onChange={(e) => onThreshold(num(e.target.value))}
            aria-label="Seuil"
            className={`${smallField} w-12 px-1.5 py-1 text-xs`}
          />
        )}
      </span>
      {dice && (
        <RollButton
          dice={dice}
          onRoll={() => roll(label, dice, op, threshold, mods)}
        />
      )}
    </span>
  );
}

/* ------------------------------ Vues par type ------------------------------ */

/** Champ photo : upload (action serveur), aperçu, retrait. */
function ImageField({
  token,
  gameId,
  playerId,
  fieldId,
  value,
  onChange,
}: {
  token: string;
  gameId: string;
  playerId: string;
  fieldId: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const src = value
    ? `/api/character-image/${gameId}/${playerId}/${value}`
    : null;

  const onFile = (file: File) => {
    setErr(null);
    const fd = new FormData();
    fd.set("file", file);
    start(async () => {
      const r = await uploadCharacterImage(token, fieldId, fd);
      if (r.error) setErr(r.error);
      else if (r.value) onChange(r.value);
    });
  };

  return (
    <div className="flex items-start gap-3">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt="Photo du personnage"
          className="h-24 w-24 rounded-panel border border-iron object-cover"
        />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded-panel border border-dashed border-iron text-2xl text-content-faint">
          🖼️
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <input
          ref={inputRef}
          type="file"
          accept={MAP_ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? "Envoi…" : value ? "Changer" : "Ajouter une photo"}
          </Button>
          {value && (
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await deleteCharacterImage(token, fieldId);
                  onChange("");
                })
              }
              className={`${iconBtn} hover:text-red`}
            >
              Retirer
            </button>
          )}
        </div>
        {err && <p className="text-sm text-red">{err}</p>}
        <p className="text-xs text-content-faint">png, jpg, webp, gif — max 5 Mo</p>
      </div>
    </div>
  );
}

function InformationsView({
  section,
  value,
  onChange,
  token,
  gameId,
  playerId,
}: {
  section: InformationsSection;
  value: InformationsData;
  onChange: (v: InformationsData) => void;
  token: string;
  gameId: string;
  playerId: string;
}) {
  const setField = (id: string, v: InfoValue) =>
    onChange({ values: { ...value.values, [id]: v } });

  if (section.items.length === 0) {
    return (
      <p className="text-sm text-content-faint">
        Aucun champ défini par le MJ.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {section.items.map((f) => {
        const raw = value.values[f.id];
        const str = typeof raw === "string" ? raw : "";
        const arr = Array.isArray(raw) ? raw : [];
        return (
          <div key={f.id} className="flex flex-col gap-1">
            <label className="text-sm font-medium text-content-muted">
              {f.label || "Champ"}
            </label>
            {f.type === "text" && (
              <input
                value={str}
                onChange={(e) => setField(f.id, e.target.value)}
                className={`${smallField} w-full sm:max-w-md`}
              />
            )}
            {f.type === "longtext" && (
              <textarea
                value={str}
                onChange={(e) => setField(f.id, e.target.value)}
                rows={4}
                className={`${smallField} resize-y`}
              />
            )}
            {f.type === "select" && (
              <select
                value={str}
                onChange={(e) => setField(f.id, e.target.value)}
                className={`${smallField} w-full sm:w-64`}
              >
                <option value="">— choisir —</option>
                {(f.options ?? []).map((o, i) => (
                  <option key={i} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            )}
            {f.type === "multiselect" &&
              ((f.options ?? []).length === 0 ? (
                <span className="text-sm text-content-faint">
                  Aucune option définie.
                </span>
              ) : (
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {(f.options ?? []).map((o, i) => (
                    <label
                      key={i}
                      className="flex items-center gap-1.5 text-sm text-content-strong"
                    >
                      <input
                        type="checkbox"
                        checked={arr.includes(o)}
                        onChange={(e) =>
                          setField(
                            f.id,
                            e.target.checked
                              ? [...arr, o]
                              : arr.filter((x) => x !== o),
                          )
                        }
                      />
                      {o}
                    </label>
                  ))}
                </div>
              ))}
            {f.type === "image" && (
              <ImageField
                token={token}
                gameId={gameId}
                playerId={playerId}
                fieldId={f.id}
                value={str}
                onChange={(v) => setField(f.id, v)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function AttributsView({
  section,
  value,
  onChange,
  roll,
  modDetails,
}: {
  section: AttributsSection;
  value: AttributsData;
  onChange: (v: AttributsData) => void;
  roll: RollFn;
  /** Détail des modificateurs actifs par id d'attribut. */
  modDetails: Record<string, RollMod[]>;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => {
        const base = value.attrs[it.id] ?? 0;
        const applied = modDetails[it.id] ?? [];
        const mod = applied.reduce((sum, m) => sum + m.delta, 0);
        const effective = base + mod;
        return (
          <div key={it.id} className="flex flex-wrap items-center gap-3">
            <div className="min-w-[8rem] flex-1">
              <span className="font-medium text-content-strong">{it.name}</span>
              {it.description && (
                <span className="ml-2 text-sm text-content-faint">
                  {it.description}
                </span>
              )}
            </div>
            <input
              type="number"
              value={base}
              onChange={(e) =>
                onChange({
                  ...value,
                  attrs: { ...value.attrs, [it.id]: num(e.target.value) },
                })
              }
              className={`${numValueField} w-16`}
              aria-label={`Valeur de base de ${it.name}`}
            />
            <span className="text-sm tabular-nums text-content-faint">
              {mod >= 0 ? `+${mod}` : mod} mod
            </span>
            <span
              className="text-sm font-semibold tabular-nums text-content-strong"
              title="Valeur effective (base + modificateurs)"
            >
              = {effective}
            </span>
            <ElementRoll
              dice={resolveOverride(it.dice, value.dice?.[it.id])}
              op={resolveOverride(it.op, value.op?.[it.id])}
              threshold={effective}
              onDice={(d) => onChange({ ...value, dice: { ...value.dice, [it.id]: d } })}
              onOp={(o) => onChange({ ...value, op: { ...value.op, [it.id]: o } })}
              label={it.name}
              roll={roll}
              mods={applied}
            />
          </div>
        );
      })}
    </div>
  );
}

function ModificateursView({
  section,
  value,
  onChange,
  attributs,
}: {
  section: ModificateursSection;
  value: ModificateursData;
  onChange: (v: ModificateursData) => void;
  attributs: AttrOption[];
}) {
  const update = (id: string, patch: Partial<ModificateurItem>) =>
    onChange({
      extra: value.extra.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });
  const attrName = (id: string) =>
    attributs.find((a) => a.id === id)?.name || "—";

  const disabled = new Set(value.disabledBase ?? []);
  const toggleBase = (id: string, on: boolean) => {
    const next = new Set(disabled);
    if (on) next.delete(id);
    else next.add(id);
    onChange({ ...value, disabledBase: [...next] });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Modificateurs de base (MJ) : lecture seule, mais activables. */}
      {section.items.map((it) => {
        const on = !disabled.has(it.id);
        return (
          <div key={it.id} className="flex items-center gap-2 text-sm">
            <Toggle
              checked={on}
              onChange={(c) => toggleBase(it.id, c)}
              ariaLabel={`Activer ${it.name || "le modificateur"}`}
            />
            <span
              className={
                on
                  ? "font-medium text-content-strong"
                  : "font-medium text-content-faint line-through"
              }
            >
              {it.name || "Modificateur"}
            </span>
            <span
              className={`tabular-nums ${on ? "text-content-muted" : "text-content-faint line-through"}`}
            >
              {it.sign}
              {it.value} → {attrName(it.targetAttrId)}
            </span>
          </div>
        );
      })}

      {/* Modificateurs personnels (joueur), éditables + activables. */}
      {value.extra.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <Toggle
            checked={it.active !== false}
            onChange={(c) => update(it.id, { active: c })}
            ariaLabel="Activer le modificateur"
          />
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom (ex. Armure lourde)"
            className={`${smallField} min-w-[10rem] flex-1`}
          />
          <select
            value={it.sign}
            onChange={(e) =>
              update(it.id, { sign: e.target.value === "-" ? "-" : "+" })
            }
            aria-label="Signe"
            className={smallField}
          >
            <option value="+">+</option>
            <option value="-">−</option>
          </select>
          <input
            type="number"
            value={it.value}
            onChange={(e) => update(it.id, { value: num(e.target.value) })}
            aria-label="Valeur"
            className={`${numValueField} w-20`}
          />
          <select
            value={it.targetAttrId}
            onChange={(e) => update(it.id, { targetAttrId: e.target.value })}
            aria-label="Attribut ciblé"
            className={`${smallField} min-w-[9rem] flex-1`}
          >
            <option value="">— attribut ciblé —</option>
            {attributs.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name || "(sans nom)"}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() =>
              onChange({ extra: value.extra.filter((x) => x.id !== it.id) })
            }
            className={iconBtn}
            aria-label="Supprimer"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            extra: [
              ...value.extra,
              { id: uid(), name: "", value: 0, sign: "+", targetAttrId: "" },
            ],
          })
        }
        className={addRowBtn}
      >
        + Ajouter un modificateur
      </button>
    </div>
  );
}

function AptitudesView({
  section,
  value,
  onChange,
  roll,
}: {
  section: AptitudesSection;
  value: AptitudesData;
  onChange: (v: AptitudesData) => void;
  roll: RollFn;
}) {
  const update = (id: string, patch: Partial<AptitudeItem>) =>
    onChange({
      ...value,
      extra: value.extra.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });

  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-content-strong">{it.name}</span>
          {it.effect && (
            <span className="text-sm text-content-faint">{it.effect}</span>
          )}
          <span className="ml-auto">
            <ElementRoll
              dice={resolveOverride(it.dice, value.baseDice?.[it.id])}
              op={resolveOverride(it.op, value.baseOp?.[it.id])}
              threshold={resolveOverride(it.threshold, value.baseThreshold?.[it.id]) ?? 0}
              onDice={(d) =>
                onChange({ ...value, baseDice: { ...value.baseDice, [it.id]: d } })
              }
              onOp={(o) =>
                onChange({ ...value, baseOp: { ...value.baseOp, [it.id]: o } })
              }
              onThreshold={(n) =>
                onChange({
                  ...value,
                  baseThreshold: { ...value.baseThreshold, [it.id]: n },
                })
              }
              label={it.name}
              roll={roll}
            />
          </span>
        </div>
      ))}
      {value.extra.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom"
            className={`${smallField} min-w-[10rem] flex-1`}
          />
          <input
            value={it.effect}
            onChange={(e) => update(it.id, { effect: e.target.value })}
            placeholder="Effet"
            className={`${smallField} min-w-0 flex-1`}
          />
          <ElementRoll
            dice={it.dice ?? null}
            op={it.op ?? null}
            threshold={it.threshold ?? 0}
            onDice={(d) => update(it.id, { dice: d ?? undefined })}
            onOp={(o) => update(it.id, { op: o ?? undefined })}
            onThreshold={(n) => update(it.id, { threshold: n })}
            label={it.name || "Aptitude"}
            roll={roll}
          />
          <button
            type="button"
            onClick={() =>
              onChange({ ...value, extra: value.extra.filter((x) => x.id !== it.id) })
            }
            className={iconBtn}
            aria-label="Supprimer"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            ...value,
            extra: [...value.extra, { id: uid(), name: "", effect: "" }],
          })
        }
        className={addRowBtn}
      >
        + Ajouter une aptitude
      </button>
    </div>
  );
}

function InventaireCard({
  item,
  onEdit,
  onRemove,
  roll,
}: {
  item: InventaireItem;
  onEdit: () => void;
  onRemove: () => void;
  roll: RollFn;
}) {
  return (
    <div className="flex gap-3 rounded-panel border border-iron bg-base-800 p-3">
      <div className="text-2xl leading-none">{item.emoji || "📦"}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <h4 className="break-words font-display font-semibold text-content-strong">
            {item.name || "Sans nom"}
          </h4>
          {item.quantity !== 1 && (
            <span className="rounded-control bg-base-500 px-1.5 py-0.5 text-xs font-medium text-content-muted">
              ×{item.quantity}
            </span>
          )}
        </div>
        {item.description && (
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-content-muted">
            {item.description}
          </p>
        )}
        {item.dice && (
          <div className="mt-2">
            <RollButton
              dice={item.dice}
              onRoll={() =>
                roll(
                  item.name || "Objet",
                  item.dice as DiceType,
                  item.op ?? null,
                  item.threshold ?? 0,
                )
              }
            />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={onEdit}
          className={iconBtn}
          aria-label="Éditer l'objet"
        >
          ✏️
        </button>
        <button
          type="button"
          onClick={onRemove}
          className={`${iconBtn} hover:text-red`}
          aria-label="Supprimer l'objet"
        >
          🗑
        </button>
      </div>
    </div>
  );
}

function InventaireEdit({
  item,
  onChange,
  onDone,
  onRemove,
}: {
  item: InventaireItem;
  onChange: (patch: Partial<InventaireItem>) => void;
  onDone: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-panel border border-torch/60 bg-base-800 p-3">
      <div className="flex gap-2">
        <EmojiPicker value={item.emoji} onChange={(emoji) => onChange({ emoji })} />
        <input
          value={item.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Nom de l'objet"
          className={`${smallField} min-w-0 flex-1`}
        />
      </div>
      <textarea
        value={item.description}
        onChange={(e) => onChange({ description: e.target.value })}
        placeholder="Description"
        rows={2}
        className={`${smallField} resize-y`}
      />
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-sm text-content-faint">
          Quantité
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => onChange({ quantity: num(e.target.value) })}
            className={`${numValueField} w-16`}
          />
        </label>
        <label className="flex items-center gap-1.5 text-sm text-content-faint">
          Dé
          <DiceSelect
            value={item.dice ?? null}
            onChange={(d) => onChange({ dice: d ?? undefined })}
            ariaLabel="Dé de l'objet"
          />
        </label>
        <label className="flex items-center gap-1.5 text-sm text-content-faint">
          Cond.
          <OpSelect
            value={item.op ?? null}
            onChange={(o) => onChange({ op: o ?? undefined })}
          />
        </label>
        {item.op && (
          <input
            type="number"
            value={item.threshold ?? 0}
            onChange={(e) => onChange({ threshold: num(e.target.value) })}
            aria-label="Seuil"
            className={`${smallField} w-16`}
          />
        )}
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onRemove}
          className="rounded-control px-2 py-1 text-sm font-medium text-content-muted transition-colors hover:text-red"
        >
          Supprimer
        </button>
        <Button type="button" variant="secondary" size="sm" onClick={onDone}>
          Terminé
        </Button>
      </div>
    </div>
  );
}

function InventaireView({
  value,
  onChange,
  roll,
}: {
  value: InventaireData;
  onChange: (v: InventaireData) => void;
  roll: RollFn;
}) {
  const [editing, setEditing] = useState<Set<string>>(new Set());
  const setEdit = (id: string, on: boolean) =>
    setEditing((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const update = (id: string, patch: Partial<InventaireItem>) =>
    onChange({
      items: value.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });
  const remove = (id: string) => {
    onChange({ items: value.items.filter((x) => x.id !== id) });
    setEdit(id, false);
  };
  const add = () => {
    const id = uid();
    onChange({
      items: [
        ...value.items,
        { id, emoji: "", name: "", description: "", quantity: 1 },
      ],
    });
    setEdit(id, true);
  };

  return (
    <div className="flex flex-col gap-3">
      {value.items.length > 0 && (
        <div className="grid items-start gap-3 sm:grid-cols-2">
          {value.items.map((it) =>
            editing.has(it.id) ? (
              <InventaireEdit
                key={it.id}
                item={it}
                onChange={(patch) => update(it.id, patch)}
                onDone={() => setEdit(it.id, false)}
                onRemove={() => remove(it.id)}
              />
            ) : (
              <InventaireCard
                key={it.id}
                item={it}
                onEdit={() => setEdit(it.id, true)}
                onRemove={() => remove(it.id)}
                roll={roll}
              />
            ),
          )}
        </div>
      )}
      <button type="button" onClick={add} className={addRowBtn}>
        + Ajouter un objet
      </button>
    </div>
  );
}

function ArmesView({
  value,
  onChange,
  roll,
}: {
  value: ArmesData;
  onChange: (v: ArmesData) => void;
  roll: RollFn;
}) {
  const update = (id: string, patch: Partial<ArmeItem>) =>
    onChange({
      items: value.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });

  return (
    <div className="flex flex-col gap-2">
      {value.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Arme"
            className={`${smallField} min-w-[10rem] flex-1`}
          />
          <input
            value={it.damage}
            onChange={(e) => update(it.id, { damage: e.target.value })}
            placeholder="Dégâts"
            className={`${smallField} w-24`}
          />
          <input
            value={it.description}
            onChange={(e) => update(it.id, { description: e.target.value })}
            placeholder="Description"
            className={`${smallField} min-w-0 flex-1`}
          />
          <ElementRoll
            dice={it.dice ?? null}
            op={it.op ?? null}
            threshold={it.threshold ?? 0}
            onDice={(d) => update(it.id, { dice: d ?? undefined })}
            onOp={(o) => update(it.id, { op: o ?? undefined })}
            onThreshold={(n) => update(it.id, { threshold: n })}
            label={it.name || "Arme"}
            roll={roll}
          />
          <button
            type="button"
            onClick={() =>
              onChange({ items: value.items.filter((x) => x.id !== it.id) })
            }
            className={iconBtn}
            aria-label="Supprimer"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            items: [
              ...value.items,
              { id: uid(), name: "", damage: "", description: "" },
            ],
          })
        }
        className={addRowBtn}
      >
        + Ajouter une arme
      </button>
    </div>
  );
}

function ArmuresView({
  value,
  onChange,
  roll,
}: {
  value: ArmuresData;
  onChange: (v: ArmuresData) => void;
  roll: RollFn;
}) {
  const update = (id: string, patch: Partial<ArmureItem>) =>
    onChange({
      items: value.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });

  return (
    <div className="flex flex-col gap-2">
      {value.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Armure"
            className={`${smallField} min-w-[10rem] flex-1`}
          />
          <input
            value={it.protection}
            onChange={(e) => update(it.id, { protection: e.target.value })}
            placeholder="Protection"
            className={`${smallField} w-24`}
          />
          <input
            value={it.description}
            onChange={(e) => update(it.id, { description: e.target.value })}
            placeholder="Description"
            className={`${smallField} min-w-0 flex-1`}
          />
          <ElementRoll
            dice={it.dice ?? null}
            op={it.op ?? null}
            threshold={it.threshold ?? 0}
            onDice={(d) => update(it.id, { dice: d ?? undefined })}
            onOp={(o) => update(it.id, { op: o ?? undefined })}
            onThreshold={(n) => update(it.id, { threshold: n })}
            label={it.name || "Armure"}
            roll={roll}
          />
          <button
            type="button"
            onClick={() =>
              onChange({ items: value.items.filter((x) => x.id !== it.id) })
            }
            className={iconBtn}
            aria-label="Supprimer"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange({
            items: [
              ...value.items,
              { id: uid(), name: "", protection: "", description: "" },
            ],
          })
        }
        className={addRowBtn}
      >
        + Ajouter une armure
      </button>
    </div>
  );
}

function JaugeView({
  section,
  value,
  onChange,
}: {
  section: JaugesSection;
  value: JaugeData;
  onChange: (v: JaugeData) => void;
}) {
  if (section.items.length === 0) {
    return (
      <p className="text-sm text-content-faint">Aucune jauge définie par le MJ.</p>
    );
  }
  const clamp = (n: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, n));
  // Max effectif : surcharge joueur si présente, sinon max du gabarit (MJ).
  const effMax = (id: string, tplMax: number) => value.max?.[id] ?? tplMax;

  const setCurrent = (id: string, n: number, max: number) =>
    onChange({ ...value, current: { ...value.current, [id]: clamp(n, 0, max) } });
  const setMax = (id: string, n: number) => {
    const max = Math.max(0, n);
    const cur = value.current[id] ?? 0;
    onChange({
      ...value,
      max: { ...(value.max ?? {}), [id]: max },
      // Rabote la valeur courante si elle dépasse le nouveau maximum.
      current: { ...value.current, [id]: Math.min(cur, max) },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      {section.items.map((g) => {
        const max = effMax(g.id, g.max);
        return (
          <div key={g.id} className="flex items-center gap-2">
            <span className="text-lg leading-none" aria-hidden>
              {g.emoji || "❤️"}
            </span>
            <span className="min-w-0 flex-1 truncate font-medium text-content-strong">
              {g.name || "Jauge"}
            </span>
            <input
              type="number"
              value={value.current[g.id] ?? 0}
              onChange={(e) => setCurrent(g.id, num(e.target.value), max)}
              aria-label={`${g.name || "Jauge"} — valeur`}
              className={`${numValueField} w-20`}
            />
            <span className="text-content-muted">/</span>
            <input
              type="number"
              value={max}
              onChange={(e) => setMax(g.id, num(e.target.value))}
              aria-label={`${g.name || "Jauge"} — maximum`}
              className={`${numValueField} w-20`}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ Formulaire ------------------------------ */

function SectionView({
  section,
  data,
  onChange,
  roll,
  modDetails,
  attributs,
  token,
  gameId,
  playerId,
}: {
  section: Section;
  data: SectionData;
  onChange: (d: SectionData) => void;
  roll: RollFn;
  modDetails: Record<string, RollMod[]>;
  attributs: AttrOption[];
  token: string;
  gameId: string;
  playerId: string;
}) {
  switch (section.kind) {
    case "informations":
      return (
        <InformationsView
          section={section}
          value={data as InformationsData}
          onChange={onChange}
          token={token}
          gameId={gameId}
          playerId={playerId}
        />
      );
    case "attributs":
      return (
        <AttributsView
          section={section}
          value={data as AttributsData}
          onChange={onChange}
          roll={roll}
          modDetails={modDetails}
        />
      );
    case "modificateurs":
      return (
        <ModificateursView
          section={section}
          value={data as ModificateursData}
          onChange={onChange}
          attributs={attributs}
        />
      );
    case "aptitudes":
      return (
        <AptitudesView
          section={section}
          value={data as AptitudesData}
          onChange={onChange}
          roll={roll}
        />
      );
    case "inventaire":
      return (
        <InventaireView
          value={data as InventaireData}
          onChange={onChange}
          roll={roll}
        />
      );
    case "armes":
      return (
        <ArmesView value={data as ArmesData} onChange={onChange} roll={roll} />
      );
    case "armures":
      return (
        <ArmuresView value={data as ArmuresData} onChange={onChange} roll={roll} />
      );
    case "jauge":
      return (
        <JaugeView section={section} value={data as JaugeData} onChange={onChange} />
      );
  }
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

/** Délai de debounce avant enregistrement automatique (ms). */
const SAVE_DEBOUNCE_MS = 700;

export function CharacterSheetForm({
  token,
  gameId,
  playerId,
  template,
  initialData,
}: {
  token: string;
  gameId: string;
  playerId: string;
  template: SheetTemplate;
  initialData: SheetData;
}) {
  const [data, setData] = useState<SheetData>(initialData);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const firstRender = useRef(true);

  const setSection = (id: string, d: SectionData) =>
    setData((prev) => ({
      ...prev,
      sections: { ...prev.sections, [id]: d },
    }));

  const roll: RollFn = (label, dice, op, threshold, mods) =>
    rollDice(token, label, dice, op, threshold, mods);

  // Attributs disponibles (cibles de modificateurs) et détail des modificateurs
  // actifs par attribut (base MJ + perso joueur). Recalculés à chaque changement.
  // Le détail sert à la fois au calcul de la valeur effective (seuil) et à la
  // journalisation des jets.
  const attributs: AttrOption[] = template.sections
    .filter((s) => s.kind === "attributs")
    .flatMap((s) => s.items.map((it) => ({ id: it.id, name: it.name })));

  const modDetails = activeModifiers(template, data);

  // Enregistrement automatique, debouncé : sauve 700 ms après la dernière
  // modification. Chaque changement annule la sauvegarde précédente en attente.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setStatus("saving");
    const handle = setTimeout(() => {
      saveCharacterSheet(token, data)
        .then((r) => setStatus(r?.error ? "error" : "saved"))
        .catch(() => setStatus("error"));
    }, SAVE_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [data, token]);

  return (
    <DiceTrayProvider>
      <div className="mt-6 flex flex-col gap-4">
        {template.sections.map((s) => (
          <CollapsibleSection key={s.id} title={s.title}>
            <SectionView
              section={s}
              data={data.sections[s.id]}
              onChange={(d) => setSection(s.id, d)}
              roll={roll}
              modDetails={modDetails}
              attributs={attributs}
              token={token}
              gameId={gameId}
              playerId={playerId}
            />
          </CollapsibleSection>
        ))}

        <div
          aria-live="polite"
          className="h-5 text-sm font-medium text-content-faint"
        >
          {status === "saving" && "Enregistrement…"}
          {status === "saved" && (
            <span className="text-green">Enregistré ✓</span>
          )}
          {status === "error" && (
            <span className="text-red">Échec de l&apos;enregistrement</span>
          )}
        </div>
      </div>
    </DiceTrayProvider>
  );
}
