/**
 * Politique des documents de référence : types autorisés, taille max, helpers
 * d'affichage. Client-safe (données statiques) — utilisé par la validation
 * serveur (actions/route) ET l'UI (attribut accept, icônes, tailles).
 */

/** Taille maximale par fichier (25 Mo). La limite Server Action est réglée à 30 Mo. */
export const MAX_SIZE = 25 * 1024 * 1024;

/**
 * Allowlist extension → type MIME canonique. On valide par extension et on stocke
 * le MIME canonique (le `File.type` du client n'est pas fiable et n'est jamais
 * cru tel quel).
 */
export const ALLOWED_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  txt: "text/plain; charset=utf-8",
  md: "text/markdown; charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  odt: "application/vnd.oasis.opendocument.text",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Attribut `accept` du champ fichier (ex. ".pdf,.png,…"). */
export const ACCEPT_ATTR = Object.keys(ALLOWED_TYPES)
  .map((e) => `.${e}`)
  .join(",");

/** Extension (sans point, minuscule) d'un nom de fichier, ou "" si absente. */
export function extOf(name: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(name.trim());
  return m ? m[1].toLowerCase() : "";
}

/** MIME canonique pour une extension autorisée, ou `null` si refusée. */
export function mimeForExt(ext: string): string | null {
  return ALLOWED_TYPES[ext] ?? null;
}

/** Le type s'ouvre-t-il en ligne dans le navigateur (PDF, image, texte) ? */
export function isInlineViewable(mime: string): boolean {
  return (
    mime === "application/pdf" ||
    mime.startsWith("image/") ||
    mime.startsWith("text/")
  );
}

/** Emoji d'icône selon le type. */
export function iconForMime(mime: string): string {
  if (mime === "application/pdf") return "📕";
  if (mime.startsWith("image/")) return "🖼️";
  if (mime.startsWith("text/")) return "📄";
  if (mime.includes("spreadsheet")) return "📊";
  if (mime.includes("word") || mime.includes("opendocument.text")) return "📝";
  return "📎";
}

/** Taille lisible (o / Ko / Mo). */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
}
