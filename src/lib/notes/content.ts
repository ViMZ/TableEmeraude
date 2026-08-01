import "server-only";

/**
 * Frontière de validation du contenu des notes (même esprit que `coerceData`
 * pour les fiches). Le contenu est un document ProseMirror (TipTap) **stringifié**.
 * On ne fait jamais confiance au client : titre borné, contenu re-parsé et capé.
 */

export const MAX_TITLE = 120;
/** ~100 Ko de JSON par note (garde-fou anti-abus). */
const MAX_CONTENT_BYTES = 100_000;

/** Document TipTap vide (un paragraphe). */
const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };
const EMPTY_JSON = JSON.stringify(EMPTY_DOC);

/** Titre nettoyé : chaîne bornée à `MAX_TITLE`. */
export function titleClamp(raw: unknown): string {
  return typeof raw === "string" ? raw.slice(0, MAX_TITLE) : "";
}

/**
 * Normalise un contenu de note : exige une chaîne JSON représentant un document
 * ProseMirror (`{ type: "doc", … }`), bornée en taille ; sinon renvoie un
 * document vide. La sortie est toujours du JSON valide, re-sérialisé.
 */
export function sanitizeNoteContent(raw: unknown): string {
  if (typeof raw !== "string" || raw.length === 0) return EMPTY_JSON;
  if (Buffer.byteLength(raw, "utf8") > MAX_CONTENT_BYTES) return EMPTY_JSON;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      (parsed as { type?: unknown }).type !== "doc"
    ) {
      return EMPTY_JSON;
    }
    return JSON.stringify(parsed);
  } catch {
    return EMPTY_JSON;
  }
}
