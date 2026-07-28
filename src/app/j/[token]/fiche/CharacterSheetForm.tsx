"use client";

import { useActionState, useState } from "react";
import { DiceSelect } from "@/components/dice/DiceSelect";
import { OpSelect } from "@/components/dice/OpSelect";
import { RollButton } from "@/components/dice/RollButton";
import { resolveOverride, type CompareOp, type DiceType } from "@/lib/dice";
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
  CompetencesData,
  CompetencesSection,
  InventaireData,
  InventaireItem,
  JaugeData,
  JaugeSection,
  Section,
  SectionData,
  SheetData,
  SheetTemplate,
} from "@/lib/sheets/types";
import { EmojiPicker } from "./EmojiPicker";
import { saveCharacterSheet, type SheetActionState } from "./actions";
import { rollDice } from "./dice-actions";

const initial: SheetActionState = {};

const smallField =
  "rounded-md border border-divider bg-base-900 px-2 py-1.5 text-sm text-content-strong outline-none focus:border-blurple";
const primaryBtn =
  "rounded-md bg-blurple px-4 py-2 font-semibold text-white transition-colors hover:bg-blurple-hover active:bg-blurple-active disabled:opacity-60";
const iconBtn =
  "rounded-md px-2 py-1 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong";
const addRowBtn =
  "flex items-center gap-1.5 rounded-md border border-dashed border-divider px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:border-blurple hover:text-content-strong";
const sectionCard = "rounded-xl border border-divider bg-base-700 p-4";
const sectionTitle = "mb-3 font-bold text-content-strong";

const uid = () => crypto.randomUUID();

function num(value: string): number {
  const n = Number(value);
  return value !== "" && Number.isFinite(n) ? n : 0;
}

type RollResult = { result: number; success: boolean | null };
type RollFn = (
  label: string,
  dice: DiceType,
  op: CompareOp | null,
  threshold: number,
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
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <DiceSelect value={dice} onChange={onDice} />
      <OpSelect value={op} onChange={onOp} />
      {onThreshold && op && (
        <input
          type="number"
          value={threshold}
          onChange={(e) => onThreshold(num(e.target.value))}
          aria-label="Seuil"
          className={`${smallField} w-16`}
        />
      )}
      {dice && (
        <RollButton dice={dice} onRoll={() => roll(label, dice, op, threshold)} />
      )}
    </span>
  );
}

/* ------------------------------ Vues par type ------------------------------ */

function AttributsView({
  section,
  value,
  onChange,
  roll,
}: {
  section: AttributsSection;
  value: AttributsData;
  onChange: (v: AttributsData) => void;
  roll: RollFn;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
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
            value={value.attrs[it.id] ?? 0}
            onChange={(e) =>
              onChange({
                ...value,
                attrs: { ...value.attrs, [it.id]: num(e.target.value) },
              })
            }
            className={`${smallField} w-20`}
          />
          <ElementRoll
            dice={resolveOverride(it.dice, value.dice?.[it.id])}
            op={resolveOverride(it.op, value.op?.[it.id])}
            threshold={value.attrs[it.id] ?? 0}
            onDice={(d) => onChange({ ...value, dice: { ...value.dice, [it.id]: d } })}
            onOp={(o) => onChange({ ...value, op: { ...value.op, [it.id]: o } })}
            label={it.name}
            roll={roll}
          />
        </div>
      ))}
    </div>
  );
}

function CompetencesView({
  section,
  value,
  onChange,
  roll,
}: {
  section: CompetencesSection;
  value: CompetencesData;
  onChange: (v: CompetencesData) => void;
  roll: RollFn;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-3">
          <div className="min-w-[8rem] flex-1">
            <span className="font-medium text-content-strong">{it.name}</span>
            {it.description && (
              <span className="ml-2 text-sm text-content-faint">
                {it.description}
              </span>
            )}
          </div>
          {section.levelEnabled && (
            <label className="flex items-center gap-1.5 text-sm text-content-muted">
              niv.
              <input
                type="number"
                value={value.levels[it.id] ?? 0}
                onChange={(e) =>
                  onChange({
                    ...value,
                    levels: { ...value.levels, [it.id]: num(e.target.value) },
                  })
                }
                className={`${smallField} w-16`}
              />
            </label>
          )}
          <ElementRoll
            dice={resolveOverride(it.dice, value.dice?.[it.id])}
            op={resolveOverride(it.op, value.op?.[it.id])}
            threshold={value.levels[it.id] ?? 0}
            onDice={(d) => onChange({ ...value, dice: { ...value.dice, [it.id]: d } })}
            onOp={(o) => onChange({ ...value, op: { ...value.op, [it.id]: o } })}
            label={it.name}
            roll={roll}
          />
        </div>
      ))}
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
    <div className="flex gap-3 rounded-lg border border-divider bg-base-800 p-3">
      <div className="text-2xl leading-none">{item.emoji || "📦"}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <h4 className="break-words font-semibold text-content-strong">
            {item.name || "Sans nom"}
          </h4>
          {item.quantity !== 1 && (
            <span className="rounded bg-base-500 px-1.5 py-0.5 text-xs font-medium text-content-muted">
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
    <div className="flex flex-col gap-2 rounded-lg border border-blurple/60 bg-base-800 p-3">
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
            className={`${smallField} w-16`}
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
          className="rounded-md px-2 py-1 text-sm font-medium text-content-muted transition-colors hover:text-red"
        >
          Supprimer
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md bg-base-500 px-3 py-1 text-sm font-semibold text-content-strong transition-colors hover:bg-base-400"
        >
          Terminé
        </button>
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
  section: JaugeSection;
  value: JaugeData;
  onChange: (v: JaugeData) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        value={value.current}
        onChange={(e) => onChange({ current: num(e.target.value) })}
        className={`${smallField} w-24`}
      />
      <span className="text-content-muted">/ {section.max}</span>
    </div>
  );
}

/* ------------------------------ Formulaire ------------------------------ */

function SectionView({
  section,
  data,
  onChange,
  roll,
}: {
  section: Section;
  data: SectionData;
  onChange: (d: SectionData) => void;
  roll: RollFn;
}) {
  switch (section.kind) {
    case "attributs":
      return (
        <AttributsView
          section={section}
          value={data as AttributsData}
          onChange={onChange}
          roll={roll}
        />
      );
    case "competences":
      return (
        <CompetencesView
          section={section}
          value={data as CompetencesData}
          onChange={onChange}
          roll={roll}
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

export function CharacterSheetForm({
  token,
  template,
  initialData,
}: {
  token: string;
  template: SheetTemplate;
  initialData: SheetData;
}) {
  const [data, setData] = useState<SheetData>(initialData);
  const [state, action, pending] = useActionState(saveCharacterSheet, initial);

  const setSection = (id: string, d: SectionData) =>
    setData((prev) => ({
      ...prev,
      sections: { ...prev.sections, [id]: d },
    }));

  const roll: RollFn = (label, dice, op, threshold) =>
    rollDice(token, label, dice, op, threshold);

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="data" value={JSON.stringify(data)} />

      {template.sections.map((s) => (
        <div key={s.id} className={sectionCard}>
          <h2 className={sectionTitle}>{s.title}</h2>
          <SectionView
            section={s}
            data={data.sections[s.id]}
            onChange={(d) => setSection(s.id, d)}
            roll={roll}
          />
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Enregistrement…" : "Enregistrer ma fiche"}
        </button>
        {state.error && (
          <span className="text-sm font-medium text-red">{state.error}</span>
        )}
        {state.ok && !pending && (
          <span className="text-sm font-medium text-green">Fiche enregistrée ✓</span>
        )}
      </div>
    </form>
  );
}
