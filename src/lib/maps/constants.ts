import { extOf, formatSize } from "@/lib/documents/constants";

/**
 * Politique des cartes : ce sont **toujours des images**. On réutilise les
 * helpers génériques de fichiers (`extOf`, `formatSize`) et on restreint aux
 * types image. Client-safe (statique) → utilisé par la validation serveur ET
 * l'UI (attribut accept).
 */

export { extOf, formatSize };

/** Taille maximale par carte (15 Mo). Couvert par le bodySizeLimit (30 Mo). */
export const MAX_MAP_SIZE = 15 * 1024 * 1024;

/** Allowlist extension → type MIME (images uniquement). */
export const IMAGE_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

/** Attribut `accept` du champ fichier. */
export const MAP_ACCEPT_ATTR = Object.keys(IMAGE_TYPES)
  .map((e) => `.${e}`)
  .join(",");

/** MIME canonique pour une extension image autorisée, ou `null` si refusée. */
export function mimeForImage(ext: string): string | null {
  return IMAGE_TYPES[ext] ?? null;
}
