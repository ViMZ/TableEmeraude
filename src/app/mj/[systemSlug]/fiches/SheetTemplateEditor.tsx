"use client";

import { useActionState, useState } from "react";
import { DiceSelect } from "@/components/dice/DiceSelect";
import { OpSelect } from "@/components/dice/OpSelect";
import { EmojiPicker } from "@/components/EmojiPicker";
import { SECTION_KINDS } from "@/lib/sheets/constants";
import type {
  AptitudeItem,
  AptitudesSection,
  AttributItem,
  AttributsSection,
  InfoField,
  InfoFieldType,
  InformationsSection,
  JaugeItem,
  JaugesSection,
  ModificateurItem,
  ModificateursSection,
  Section,
  SectionKind,
  SheetTemplate,
} from "@/lib/sheets/types";
import { buttonClass, fieldClass, panelClass, EmptyState } from "@/components/ui";
import { saveSheetTemplate, type TemplateActionState } from "./actions";

const initial: TemplateActionState = {};

/** Attribut proposé comme cible de modificateur. */
type AttrOption = { id: string; name: string };

const field = fieldClass;
const smallField =
  "rounded-control border border-iron bg-base-900 px-2 py-1.5 text-sm text-content-strong shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] outline-none transition-colors placeholder:text-content-faint focus:border-torch";
const primaryBtn = buttonClass();
const iconBtn =
  "rounded-control px-2 py-1 text-sm text-content-muted transition-colors hover:bg-base-500/60 hover:text-content-strong disabled:opacity-30 disabled:hover:bg-transparent";
const addRowBtn =
  "flex items-center gap-1.5 rounded-control border border-dashed border-iron px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:border-torch hover:text-content-strong";

const uid = () => crypto.randomUUID();

/** Lit un nombre depuis un input, en retombant sur 0 si vide/invalide. */
function num(value: string): number {
  const n = Number(value);
  return value !== "" && Number.isFinite(n) ? n : 0;
}

/** Crée une section vierge du type demandé. */
function makeSection(kind: SectionKind): Section {
  const id = uid();
  switch (kind) {
    case "informations":
      return { id, kind, title: "Informations", items: [] };
    case "attributs":
      return { id, kind, title: "Attributs", items: [] };
    case "aptitudes":
      return { id, kind, title: "Compétences", items: [] };
    case "modificateurs":
      return { id, kind, title: "Modificateurs", items: [] };
    case "inventaire":
      return { id, kind, title: "Inventaire" };
    case "armes":
      return { id, kind, title: "Armes" };
    case "armures":
      return { id, kind, title: "Armures" };
    case "jauge":
      return {
        id,
        kind,
        title: "Jauges",
        items: [
          { id: uid(), name: "Points de vie", emoji: "❤️", max: 10, defaultValue: 10 },
        ],
      };
  }
}

/* ------------------------------ Corps par type ------------------------------ */

/** Libellés des types de champ Informations, dans l'ordre du menu. */
const INFO_FIELD_TYPES: { value: InfoFieldType; label: string }[] = [
  { value: "text", label: "Texte court" },
  { value: "longtext", label: "Paragraphe" },
  { value: "select", label: "Choix unique" },
  { value: "multiselect", label: "Choix multiple" },
  { value: "image", label: "Photo" },
];

function OptionsEditor({
  options,
  onChange,
}: {
  options: string[];
  onChange: (options: string[]) => void;
}) {
  return (
    <div className="mt-2 flex flex-col gap-1.5 border-l border-iron/60 pl-3">
      <span className="text-xs text-content-faint">Options proposées</span>
      {options.map((o, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            value={o}
            onChange={(e) =>
              onChange(options.map((x, idx) => (idx === i ? e.target.value : x)))
            }
            placeholder={`Option ${i + 1}`}
            className={`${smallField} w-56`}
          />
          <button
            type="button"
            onClick={() => onChange(options.filter((_, idx) => idx !== i))}
            className={iconBtn}
            aria-label="Supprimer l'option"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...options, ""])}
        className={`${addRowBtn} self-start`}
      >
        + Ajouter une option
      </button>
    </div>
  );
}

function InformationsBody({
  section,
  onChange,
}: {
  section: InformationsSection;
  onChange: (s: InformationsSection) => void;
}) {
  const set = (items: InfoField[]) => onChange({ ...section, items });
  const update = (id: string, patch: Partial<InfoField>) =>
    set(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-content-faint">
        Champs remplis par le joueur (identité, description, histoire…).
      </p>
      {section.items.map((it) => {
        const hasOptions = it.type === "select" || it.type === "multiselect";
        return (
          <div
            key={it.id}
            className="rounded-control border border-iron/60 bg-base-800/40 p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={it.label}
                onChange={(e) => update(it.id, { label: e.target.value })}
                placeholder="Titre (ex. Race, Histoire…)"
                className={`${smallField} w-48`}
              />
              <select
                value={it.type}
                onChange={(e) =>
                  update(it.id, { type: e.target.value as InfoFieldType })
                }
                aria-label="Type de champ"
                className={smallField}
              >
                {INFO_FIELD_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => set(section.items.filter((x) => x.id !== it.id))}
                className={`${iconBtn} ml-auto hover:text-red`}
                aria-label="Supprimer le champ"
              >
                ✕
              </button>
            </div>
            {hasOptions && (
              <OptionsEditor
                options={it.options ?? []}
                onChange={(options) => update(it.id, { options })}
              />
            )}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() =>
          set([...section.items, { id: uid(), label: "", type: "text" }])
        }
        className={addRowBtn}
      >
        + Ajouter un champ
      </button>
    </div>
  );
}

function AttributsBody({
  section,
  onChange,
}: {
  section: AttributsSection;
  onChange: (s: AttributsSection) => void;
}) {
  const set = (items: AttributItem[]) => onChange({ ...section, items });
  const update = (id: string, patch: Partial<AttributItem>) =>
    set(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom (ex. Force)"
            className={`${smallField} w-40`}
          />
          <input
            value={it.description}
            onChange={(e) => update(it.id, { description: e.target.value })}
            placeholder="Description"
            className={`${smallField} min-w-0 flex-1`}
          />
          <label className="flex items-center gap-1 text-sm text-content-faint">
            défaut
            <input
              type="number"
              value={it.defaultValue}
              onChange={(e) => update(it.id, { defaultValue: num(e.target.value) })}
              className={`${smallField} w-20`}
            />
          </label>
          <DiceSelect
            value={it.dice ?? null}
            onChange={(d) => update(it.id, { dice: d ?? undefined })}
            ariaLabel="Dé de l'attribut"
          />
          <OpSelect
            value={it.op ?? null}
            onChange={(o) => update(it.id, { op: o ?? undefined })}
          />
          <button
            type="button"
            onClick={() => set(section.items.filter((x) => x.id !== it.id))}
            className={iconBtn}
            aria-label="Supprimer l'attribut"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          set([...section.items, { id: uid(), name: "", description: "", defaultValue: 0 }])
        }
        className={addRowBtn}
      >
        + Ajouter un attribut
      </button>
    </div>
  );
}

function AptitudesBody({
  section,
  onChange,
}: {
  section: AptitudesSection;
  onChange: (s: AptitudesSection) => void;
}) {
  const set = (items: AptitudeItem[]) => onChange({ ...section, items });
  const update = (id: string, patch: Partial<AptitudeItem>) =>
    set(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-content-faint">
        Compétences de base. Le joueur pourra ajouter les siennes.
      </p>
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom"
            className={`${smallField} w-40`}
          />
          <input
            value={it.effect}
            onChange={(e) => update(it.id, { effect: e.target.value })}
            placeholder="Effet"
            className={`${smallField} min-w-0 flex-1`}
          />
          <DiceSelect
            value={it.dice ?? null}
            onChange={(d) => update(it.id, { dice: d ?? undefined })}
            ariaLabel="Dé de la compétence"
          />
          <OpSelect
            value={it.op ?? null}
            onChange={(o) => update(it.id, { op: o ?? undefined })}
          />
          {it.op && (
            <input
              type="number"
              value={it.threshold ?? 0}
              onChange={(e) => update(it.id, { threshold: num(e.target.value) })}
              aria-label="Seuil"
              className={`${smallField} w-16`}
            />
          )}
          <button
            type="button"
            onClick={() => set(section.items.filter((x) => x.id !== it.id))}
            className={iconBtn}
            aria-label="Supprimer la compétence"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => set([...section.items, { id: uid(), name: "", effect: "" }])}
        className={addRowBtn}
      >
        + Ajouter une compétence
      </button>
    </div>
  );
}

function ModificateursBody({
  section,
  onChange,
  attributs,
}: {
  section: ModificateursSection;
  onChange: (s: ModificateursSection) => void;
  attributs: AttrOption[];
}) {
  const set = (items: ModificateurItem[]) => onChange({ ...section, items });
  const update = (id: string, patch: Partial<ModificateurItem>) =>
    set(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-content-faint">
        Modificateurs de base. Le joueur pourra ajouter les siens.
      </p>
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom (ex. Armure lourde)"
            className={`${smallField} w-40`}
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
            className={`${smallField} w-20`}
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
            onClick={() => set(section.items.filter((x) => x.id !== it.id))}
            className={iconBtn}
            aria-label="Supprimer le modificateur"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          set([
            ...section.items,
            { id: uid(), name: "", value: 0, sign: "+", targetAttrId: "" },
          ])
        }
        className={addRowBtn}
      >
        + Ajouter un modificateur
      </button>
    </div>
  );
}

function JaugeBody({
  section,
  onChange,
}: {
  section: JaugesSection;
  onChange: (s: JaugesSection) => void;
}) {
  const set = (items: JaugeItem[]) => onChange({ ...section, items });
  const update = (id: string, patch: Partial<JaugeItem>) =>
    set(section.items.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center gap-2">
          <EmojiPicker
            value={it.emoji}
            onChange={(emoji) => update(it.id, { emoji })}
            fallback="❤️"
          />
          <input
            value={it.name}
            onChange={(e) => update(it.id, { name: e.target.value })}
            placeholder="Nom (ex. Points de vie)"
            className={`${smallField} min-w-0 flex-1`}
          />
          <label className="flex items-center gap-1 text-sm text-content-faint">
            max
            <input
              type="number"
              value={it.max}
              onChange={(e) => update(it.id, { max: num(e.target.value) })}
              className={`${smallField} w-20`}
            />
          </label>
          <label className="flex items-center gap-1 text-sm text-content-faint">
            départ
            <input
              type="number"
              value={it.defaultValue}
              onChange={(e) => update(it.id, { defaultValue: num(e.target.value) })}
              className={`${smallField} w-20`}
            />
          </label>
          <button
            type="button"
            onClick={() => set(section.items.filter((x) => x.id !== it.id))}
            className={iconBtn}
            aria-label="Supprimer la jauge"
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          set([
            ...section.items,
            { id: uid(), name: "", emoji: "", max: 10, defaultValue: 10 },
          ])
        }
        className={addRowBtn}
      >
        + Ajouter une jauge
      </button>
    </div>
  );
}

/* ------------------------------ Carte de section ------------------------------ */

function SectionCard({
  section,
  index,
  total,
  attributs,
  onChange,
  onRemove,
  onMove,
}: {
  section: Section;
  index: number;
  total: number;
  attributs: AttrOption[];
  onChange: (s: Section) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const meta = SECTION_KINDS.find((k) => k.kind === section.kind);

  return (
    <div className={panelClass({ className: "p-4" })}>
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg" aria-hidden>
          {meta?.emoji}
        </span>
        <input
          value={section.title}
          onChange={(e) => onChange({ ...section, title: e.target.value })}
          placeholder={meta?.label}
          className={`${field} flex-1 font-display font-semibold`}
        />
        <span className="hidden text-xs text-content-faint sm:inline">
          {meta?.label}
        </span>
        <div className="ml-auto flex items-center">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className={iconBtn}
            aria-label="Monter"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className={iconBtn}
            aria-label="Descendre"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={onRemove}
            className={`${iconBtn} hover:text-red`}
            aria-label="Supprimer la section"
          >
            🗑
          </button>
        </div>
      </div>

      {section.kind === "informations" && (
        <InformationsBody section={section} onChange={onChange} />
      )}
      {section.kind === "attributs" && (
        <AttributsBody section={section} onChange={onChange} />
      )}
      {section.kind === "aptitudes" && (
        <AptitudesBody section={section} onChange={onChange} />
      )}
      {section.kind === "modificateurs" && (
        <ModificateursBody
          section={section}
          onChange={onChange}
          attributs={attributs}
        />
      )}
      {section.kind === "jauge" && (
        <JaugeBody section={section} onChange={onChange} />
      )}
      {(section.kind === "inventaire" ||
        section.kind === "armes" ||
        section.kind === "armures") && (
        <p className="text-sm text-content-faint">
          Section libre : le joueur y ajoutera ses propres lignes.
        </p>
      )}
    </div>
  );
}

/* ------------------------------ Éditeur complet ------------------------------ */

export function SheetTemplateEditor({
  systemSlug,
  initialTemplate,
}: {
  systemSlug: string;
  initialTemplate: SheetTemplate;
}) {
  const [sections, setSections] = useState<Section[]>(initialTemplate.sections);
  const [state, action, pending] = useActionState(saveSheetTemplate, initial);

  const replace = (s: Section) =>
    setSections((prev) => prev.map((x) => (x.id === s.id ? s : x)));
  const remove = (id: string) =>
    setSections((prev) => prev.filter((x) => x.id !== id));
  const move = (index: number, dir: -1 | 1) =>
    setSections((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });

  // Attributs disponibles comme cibles de modificateurs.
  const attributs: AttrOption[] = sections
    .filter((s) => s.kind === "attributs")
    .flatMap((s) => s.items.map((it) => ({ id: it.id, name: it.name })));

  const template: SheetTemplate = { version: 1, sections };

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <input type="hidden" name="systemSlug" value={systemSlug} />
      <input type="hidden" name="template" value={JSON.stringify(template)} />

      {sections.length === 0 ? (
        <EmptyState icon="📋" title="Aucune section pour l'instant">
          Ajoute-en une ci-dessous pour composer la fiche de ce système.
        </EmptyState>
      ) : (
        sections.map((s, i) => (
          <SectionCard
            key={s.id}
            section={s}
            index={i}
            total={sections.length}
            attributs={attributs}
            onChange={replace}
            onRemove={() => remove(s.id)}
            onMove={(dir) => move(i, dir)}
          />
        ))
      )}

      <div className={panelClass({ className: "bg-base-700/50 p-4" })}>
        <p className="mb-2 font-display text-sm font-semibold text-content-strong">
          Ajouter une section
        </p>
        <div className="flex flex-wrap gap-2">
          {SECTION_KINDS.map((k) => (
            <button
              key={k.kind}
              type="button"
              onClick={() => setSections((prev) => [...prev, makeSection(k.kind)])}
              title={k.desc}
              className={buttonClass({ variant: "secondary", size: "sm" })}
            >
              <span aria-hidden>{k.emoji}</span>
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? "Enregistrement…" : "Enregistrer le gabarit"}
        </button>
        {state.error && (
          <span className="text-sm font-medium text-red">{state.error}</span>
        )}
        {state.ok && !pending && (
          <span className="text-sm font-medium text-green">Gabarit enregistré ✓</span>
        )}
      </div>
    </form>
  );
}
