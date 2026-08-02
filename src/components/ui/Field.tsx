import { cx } from "./cx";

/**
 * Style commun des champs encastrés (input, select, textarea) : champ sombre
 * en creux, bordure de fer, anneau de torche au focus.
 */
export const fieldClass =
  "w-full rounded-control border border-iron bg-base-900 px-3 py-2 text-content-strong " +
  "shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] outline-none transition-colors " +
  "placeholder:text-content-faint focus:border-torch " +
  "focus-visible:ring-2 focus-visible:ring-torch-glow/50 disabled:opacity-60";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return <input className={cx(fieldClass, className)} {...props} />;
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, ...props }: SelectProps) {
  return <select className={cx(fieldClass, "cursor-pointer", className)} {...props} />;
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return <textarea className={cx(fieldClass, className)} {...props} />;
}
