import "server-only";
import path from "node:path";

/**
 * Répertoire persistant : DB SQLite + images uploadées.
 * `/data` (volume) en prod, `.data` à la racine du projet en local.
 */
export function getDataDir(): string {
  return process.env.DATA_DIR || path.join(process.cwd(), ".data");
}

export function getDbPath(): string {
  return path.join(getDataDir(), "table-emeraude.db");
}

export function getUploadsDir(): string {
  return path.join(getDataDir(), "uploads");
}

/** Secret de signature des sessions (JWT). Obligatoire au runtime. */
export function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET manquant ou trop court (>= 16 caractères requis).",
    );
  }
  return new TextEncoder().encode(secret);
}

/** Hash scrypt du mot de passe MJ (généré par `npm run hash-mj-password`). */
export function getMjPasswordHash(): string {
  const hash = process.env.MJ_PASSWORD_HASH;
  if (!hash) {
    throw new Error(
      "MJ_PASSWORD_HASH manquant. Génère-le avec `npm run hash-mj-password`.",
    );
  }
  return hash;
}
