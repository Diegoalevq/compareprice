const panama = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Panama", year: "numeric", month: "2-digit", day: "2-digit",
});

export function businessDay(now: Date) {
  const parts = panama.formatToParts(now);
  const { year, month, day } = Object.fromEntries(parts.map(part => [part.type, part.value]));
  if (!year || !month || !day) throw new Error("Fecha comercial incompleta");
  return `${year.padStart(4, "0")}-${month}-${day}`;
}
