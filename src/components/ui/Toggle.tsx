import { cx } from "./cx";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Libellé accessible (le toggle n'a pas de texte visible). */
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
};

/**
 * Interrupteur (switch) accessible, dans la DA « Donjon aux torches » : piste
 * ambrée quand actif, fer encastré quand inactif, pouce qui coulisse. Contrôlé
 * (`checked`/`onChange`) et exposé comme `role="switch"` (activable au clavier).
 */
export function Toggle({
  checked,
  onChange,
  ariaLabel,
  disabled,
  className,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-torch-glow/60",
        "disabled:cursor-default disabled:opacity-60",
        checked
          ? "border-torch-active bg-torch"
          : "border-iron bg-base-900 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]",
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          "pointer-events-none inline-block h-3.5 w-3.5 rounded-full shadow transition-transform",
          checked
            ? "translate-x-[1.125rem] bg-base-900"
            : "translate-x-0.5 bg-content-muted",
        )}
      />
    </button>
  );
}
