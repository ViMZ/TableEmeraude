"use client";

import { Button, type ButtonSize } from "@/components/ui";

/**
 * Bouton de suppression (action serveur liée) protégé par une confirmation
 * navigateur. `action` est une Server Action déjà liée à ses arguments.
 */
export function ConfirmDeleteButton({
  action,
  confirmLabel,
  children,
  size = "sm",
  className,
}: {
  action: () => Promise<void>;
  confirmLabel: string;
  children: React.ReactNode;
  size?: ButtonSize;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmLabel)) e.preventDefault();
      }}
      className={className}
    >
      <Button type="submit" variant="danger" size={size}>
        {children}
      </Button>
    </form>
  );
}
