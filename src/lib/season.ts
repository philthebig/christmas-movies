/** The year the "Watched" checkboxes currently belong to. */
export function currentSeason(now = new Date()): number {
  const timeZone = process.env.APP_TIMEZONE || "America/Toronto";
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric" }).format(now));
}
