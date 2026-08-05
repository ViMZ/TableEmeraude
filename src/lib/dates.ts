/**
 * Formatage de dates en français. Sans dépendance : `Intl` natif.
 */

const dateFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Date absolue courte, ex. « 12 juil. 2026 ». */
export function formatDate(d: Date): string {
  return dateFmt.format(d);
}

const rtf = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/**
 * Date relative à maintenant, ex. « il y a 2 jours », « hier ». Choisit
 * automatiquement l'unité la plus lisible (minute → année).
 */
export function formatRelative(d: Date, now: Date = new Date()): string {
  const diff = d.getTime() - now.getTime();
  const abs = Math.abs(diff);
  if (abs < HOUR) return rtf.format(Math.round(diff / MIN), "minute");
  if (abs < DAY) return rtf.format(Math.round(diff / HOUR), "hour");
  if (abs < 30 * DAY) return rtf.format(Math.round(diff / DAY), "day");
  if (abs < 365 * DAY) return rtf.format(Math.round(diff / (30 * DAY)), "month");
  return rtf.format(Math.round(diff / (365 * DAY)), "year");
}
