import "server-only";
import { randomBytes, randomUUID } from "node:crypto";

/** Identifiant primaire (UUID v4). */
export function newId(): string {
  return randomUUID();
}

/** Jeton d'invitation non devinable (lien joueurs). */
export function newInviteToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Slug URL-safe dérivé d'un nom libre. */
export function slugify(input: string): string {
  return (
    input
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "") // retire les accents combinés
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "jdr"
  );
}
