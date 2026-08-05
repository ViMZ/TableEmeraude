import {
  OP_SYMBOL,
  resolveOverride,
  type CompareOp,
  type DiceType,
  type RollMod,
} from "@/lib/dice";
import { activeModifiers } from "@/lib/sheets/modifiers";
import type {
  AptitudesData,
  AptitudesSection,
  ArmesData,
  ArmuresData,
  AttributsData,
  AttributsSection,
  InformationsData,
  InformationsSection,
  InventaireData,
  JaugeData,
  JaugesSection,
  ModificateursData,
  ModificateursSection,
  Section,
  SectionData,
  SheetData,
  SheetTemplate,
} from "@/lib/sheets/types";
import { CollapsibleSection } from "@/components/CollapsibleSection";

const emptyLine = "text-sm text-content-faint";

/** Pastille figée « dé + condition » (équivalent lecture seule du lanceur). */
function RollTag({
  dice,
  op,
  threshold,
}: {
  dice: DiceType | null;
  op: CompareOp | null;
  threshold?: number | null;
}) {
  if (!dice) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-control border border-divider bg-base-900/50 px-2 py-0.5 text-xs text-content-muted">
      🎲 {dice}
      {op && (
        <span className="tabular-nums text-content-faint">
          {OP_SYMBOL[op]} {threshold}
        </span>
      )}
    </span>
  );
}

function InformationsRO({
  section,
  value,
  gameId,
  playerId,
}: {
  section: InformationsSection;
  value: InformationsData;
  gameId: string;
  playerId: string;
}) {
  if (section.items.length === 0)
    return <p className={emptyLine}>Aucun champ.</p>;
  return (
    <dl className="flex flex-col gap-3">
      {section.items.map((f) => {
        const raw = value.values[f.id];
        const str = typeof raw === "string" ? raw : "";
        const arr = Array.isArray(raw) ? raw : [];
        return (
          <div key={f.id}>
            <dt className="text-xs font-medium uppercase tracking-wide text-content-faint">
              {f.label || "Champ"}
            </dt>
            <dd className="mt-0.5 text-sm">
              {f.type === "image" ? (
                str ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/character-image/${gameId}/${playerId}/${str}`}
                    alt="Photo du personnage"
                    className="h-32 w-32 rounded-panel border border-iron object-cover"
                  />
                ) : (
                  <span className="text-content-faint">—</span>
                )
              ) : f.type === "multiselect" ? (
                arr.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {arr.map((v, i) => (
                      <span
                        key={i}
                        className="rounded-control bg-base-500 px-2 py-0.5 text-xs text-content-muted"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-content-faint">—</span>
                )
              ) : f.type === "longtext" ? (
                str ? (
                  <p className="whitespace-pre-wrap break-words text-content-strong">
                    {str}
                  </p>
                ) : (
                  <span className="text-content-faint">—</span>
                )
              ) : str ? (
                <span className="text-content-strong">{str}</span>
              ) : (
                <span className="text-content-faint">—</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function AttributsRO({
  section,
  value,
  mods,
}: {
  section: AttributsSection;
  value: AttributsData;
  mods: Record<string, RollMod[]>;
}) {
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((it) => {
        const base = value.attrs[it.id] ?? 0;
        const applied = mods[it.id] ?? [];
        const sum = applied.reduce((s, m) => s + m.delta, 0);
        const eff = base + sum;
        const dice = resolveOverride(it.dice, value.dice?.[it.id]);
        const op = resolveOverride(it.op, value.op?.[it.id]);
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
            <span className="tabular-nums text-content-muted">{base}</span>
            {sum !== 0 && (
              <span className="text-xs tabular-nums text-content-faint">
                {sum >= 0 ? `+${sum}` : sum} mod
              </span>
            )}
            <span
              className="text-base font-semibold tabular-nums text-content-strong"
              title="Valeur effective (base + modificateurs)"
            >
              = {eff}
            </span>
            <RollTag dice={dice} op={op} threshold={eff} />
          </div>
        );
      })}
    </div>
  );
}

function ModificateursRO({
  section,
  value,
  attrName,
}: {
  section: ModificateursSection;
  value: ModificateursData;
  attrName: (id: string) => string;
}) {
  const disabled = new Set(value.disabledBase ?? []);
  const rows = [
    ...section.items.map((it) => ({ item: it, on: !disabled.has(it.id) })),
    ...(value.extra ?? []).map((it) => ({ item: it, on: it.active !== false })),
  ];
  if (rows.length === 0) return <p className={emptyLine}>Aucun modificateur.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {rows.map(({ item, on }) => (
        <li key={item.id} className="flex items-center gap-2 text-sm">
          <span className={on ? "text-green" : "text-content-faint"} aria-hidden>
            {on ? "●" : "○"}
          </span>
          <span
            className={
              on
                ? "font-medium text-content-strong"
                : "font-medium text-content-faint line-through"
            }
          >
            {item.name || "Modificateur"}
          </span>
          <span
            className={`tabular-nums ${on ? "text-content-muted" : "text-content-faint line-through"}`}
          >
            {item.sign}
            {item.value} → {attrName(item.targetAttrId)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function AptitudesRO({
  section,
  value,
}: {
  section: AptitudesSection;
  value: AptitudesData;
}) {
  const all = [
    ...section.items.map((it) => ({
      id: it.id,
      name: it.name,
      effect: it.effect,
      dice: resolveOverride(it.dice, value.baseDice?.[it.id]),
      op: resolveOverride(it.op, value.baseOp?.[it.id]),
      threshold: resolveOverride(it.threshold, value.baseThreshold?.[it.id]) ?? 0,
    })),
    ...(value.extra ?? []).map((it) => ({
      id: it.id,
      name: it.name,
      effect: it.effect,
      dice: it.dice ?? null,
      op: it.op ?? null,
      threshold: it.threshold ?? 0,
    })),
  ];
  if (all.length === 0) return <p className={emptyLine}>Aucune compétence.</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {all.map((a) => (
        <li key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-content-strong">
            {a.name || "—"}
          </span>
          {a.effect && <span className="text-content-faint">{a.effect}</span>}
          <span className="ml-auto">
            <RollTag dice={a.dice} op={a.op} threshold={a.threshold} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function InventaireRO({ value }: { value: InventaireData }) {
  if (value.items.length === 0)
    return <p className={emptyLine}>Inventaire vide.</p>;
  return (
    <div className="grid items-start gap-3 sm:grid-cols-2">
      {value.items.map((it) => (
        <div
          key={it.id}
          className="flex gap-3 rounded-panel border border-iron bg-base-800 p-3"
        >
          <div className="text-2xl leading-none">{it.emoji || "📦"}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <h4 className="break-words font-display font-semibold text-content-strong">
                {it.name || "Sans nom"}
              </h4>
              {it.quantity !== 1 && (
                <span className="rounded-control bg-base-500 px-1.5 py-0.5 text-xs font-medium text-content-muted">
                  ×{it.quantity}
                </span>
              )}
            </div>
            {it.description && (
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-content-muted">
                {it.description}
              </p>
            )}
            {it.dice && (
              <div className="mt-2">
                <RollTag
                  dice={it.dice}
                  op={it.op ?? null}
                  threshold={it.threshold ?? 0}
                />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Lignes libres armes/armures : même forme (nom + valeur + description + dé). */
function GearRO({
  items,
  valueLabel,
  emptyText,
}: {
  items: {
    id: string;
    name: string;
    value: string;
    description: string;
    dice?: DiceType;
    op?: CompareOp;
    threshold?: number;
  }[];
  valueLabel: string;
  emptyText: string;
}) {
  if (items.length === 0) return <p className={emptyLine}>{emptyText}</p>;
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((it) => (
        <li key={it.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-content-strong">
            {it.name || "—"}
          </span>
          {it.value && (
            <span className="rounded-control bg-base-500 px-1.5 py-0.5 text-xs text-content-muted">
              {valueLabel} {it.value}
            </span>
          )}
          {it.description && (
            <span className="text-content-faint">{it.description}</span>
          )}
          <span className="ml-auto">
            <RollTag
              dice={it.dice ?? null}
              op={it.op ?? null}
              threshold={it.threshold ?? 0}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

function JaugeRO({
  section,
  value,
}: {
  section: JaugesSection;
  value: JaugeData;
}) {
  if (section.items.length === 0)
    return <p className={emptyLine}>Aucune jauge.</p>;
  return (
    <div className="flex flex-col gap-2">
      {section.items.map((g) => {
        const max = value.max?.[g.id] ?? g.max;
        const cur = value.current[g.id] ?? 0;
        const pct = max > 0 ? Math.min(100, Math.round((cur / max) * 100)) : 0;
        return (
          <div key={g.id} className="flex items-center gap-3">
            <span className="text-lg leading-none" aria-hidden>
              {g.emoji || "❤️"}
            </span>
            <span className="min-w-0 flex-1 truncate font-medium text-content-strong">
              {g.name || "Jauge"}
            </span>
            <div className="h-2 w-28 overflow-hidden rounded-full border border-iron bg-base-900">
              <div className="h-full bg-green" style={{ width: `${pct}%` }} />
            </div>
            <span className="tabular-nums text-sm font-semibold text-content-strong">
              {cur} / {max}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function renderSection(
  section: Section,
  data: SectionData | undefined,
  mods: Record<string, RollMod[]>,
  attrName: (id: string) => string,
  gameId: string,
  playerId: string,
) {
  switch (section.kind) {
    case "informations":
      return (
        <InformationsRO
          section={section}
          value={data as InformationsData}
          gameId={gameId}
          playerId={playerId}
        />
      );
    case "attributs":
      return (
        <AttributsRO
          section={section}
          value={data as AttributsData}
          mods={mods}
        />
      );
    case "modificateurs":
      return (
        <ModificateursRO
          section={section}
          value={data as ModificateursData}
          attrName={attrName}
        />
      );
    case "aptitudes":
      return <AptitudesRO section={section} value={data as AptitudesData} />;
    case "inventaire":
      return <InventaireRO value={data as InventaireData} />;
    case "armes":
      return (
        <GearRO
          items={(data as ArmesData).items.map((it) => ({
            ...it,
            value: it.damage,
          }))}
          valueLabel="⚔"
          emptyText="Aucune arme."
        />
      );
    case "armures":
      return (
        <GearRO
          items={(data as ArmuresData).items.map((it) => ({
            ...it,
            value: it.protection,
          }))}
          valueLabel="🛡"
          emptyText="Aucune armure."
        />
      );
    case "jauge":
      return <JaugeRO section={section} value={data as JaugeData} />;
  }
}

/**
 * Rendu **lecture seule** d'une fiche de personnage (consultation MJ). Reflète
 * les mêmes valeurs que la saisie joueur — valeur effective des attributs
 * (base + modificateurs actifs), overrides de dé/condition, jauges — sans aucun
 * contrôle éditable ni bouton de lancer.
 */
export function SheetView({
  template,
  data,
  gameId,
  playerId,
}: {
  template: SheetTemplate;
  data: SheetData;
  gameId: string;
  playerId: string;
}) {
  const mods = activeModifiers(template, data);
  const attrNames = new Map<string, string>();
  for (const s of template.sections) {
    if (s.kind !== "attributs") continue;
    for (const it of s.items) attrNames.set(it.id, it.name);
  }
  const attrName = (id: string) => attrNames.get(id) || "—";

  return (
    <div className="flex flex-col gap-4">
      {template.sections.map((s) => (
        <CollapsibleSection key={s.id} title={s.title}>
          {renderSection(s, data.sections[s.id], mods, attrName, gameId, playerId)}
        </CollapsibleSection>
      ))}
    </div>
  );
}
