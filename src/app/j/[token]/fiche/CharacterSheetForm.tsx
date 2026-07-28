"use client";

import { useActionState, useState } from "react";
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

/* ------------------------------ Vues par type ------------------------------ */

function AttributsView({
  section,
  value,
  onChange,
}: {
  section: AttributsSection;
  value: AttributsData;
  onChange: (v: AttributsData) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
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
              onChange({ attrs: { ...value.attrs, [it.id]: num(e.target.value) } })
            }
            className={`${smallField} w-24`}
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
}: {
  section: CompetencesSection;
  value: CompetencesData;
  onChange: (v: CompetencesData) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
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
                    levels: { ...value.levels, [it.id]: num(e.target.value) },
                  })
                }
                className={`${smallField} w-20`}
              />
            </label>
          )}
        </div>
      ))}
    </div>
  );
}

function AptitudesView({
  section,
  value,
  onChange,
}: {
  section: AptitudesSection;
  value: AptitudesData;
  onChange: (v: AptitudesData) => void;
}) {
  const update = (id: string, patch: Partial<AptitudeItem>) =>
    onChange({
      extra: value.extra.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    });

  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex items-baseline gap-2">
          <span className="font-medium text-content-strong">{it.name}</span>
          {it.effect && (
            <span className="text-sm text-content-faint">{it.effect}</span>
          )}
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
          onChange({ extra: [...value.extra, { id: uid(), name: "", effect: "" }] })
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
}: {
  item: InventaireItem;
  onEdit: () => void;
  onRemove: () => void;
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
        <EmojiPicker
          value={item.emoji}
          onChange={(emoji) => onChange({ emoji })}
        />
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
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-sm text-content-faint">
          Quantité
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => onChange({ quantity: num(e.target.value) })}
            className={`${smallField} w-16`}
          />
        </label>
        <div className="flex items-center gap-2">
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
    </div>
  );
}

function InventaireView({
  value,
  onChange,
}: {
  value: InventaireData;
  onChange: (v: InventaireData) => void;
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
}: {
  value: ArmesData;
  onChange: (v: ArmesData) => void;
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
            className={`${smallField} w-28`}
          />
          <input
            value={it.description}
            onChange={(e) => update(it.id, { description: e.target.value })}
            placeholder="Description"
            className={`${smallField} min-w-0 flex-1`}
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
}: {
  value: ArmuresData;
  onChange: (v: ArmuresData) => void;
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
            className={`${smallField} w-28`}
          />
          <input
            value={it.description}
            onChange={(e) => update(it.id, { description: e.target.value })}
            placeholder="Description"
            className={`${smallField} min-w-0 flex-1`}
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
}: {
  section: Section;
  data: SectionData;
  onChange: (d: SectionData) => void;
}) {
  switch (section.kind) {
    case "attributs":
      return (
        <AttributsView section={section} value={data as AttributsData} onChange={onChange} />
      );
    case "competences":
      return (
        <CompetencesView section={section} value={data as CompetencesData} onChange={onChange} />
      );
    case "aptitudes":
      return (
        <AptitudesView section={section} value={data as AptitudesData} onChange={onChange} />
      );
    case "inventaire":
      return <InventaireView value={data as InventaireData} onChange={onChange} />;
    case "armes":
      return <ArmesView value={data as ArmesData} onChange={onChange} />;
    case "armures":
      return <ArmuresView value={data as ArmuresData} onChange={onChange} />;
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
