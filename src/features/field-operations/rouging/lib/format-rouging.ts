import { format, parseISO } from 'date-fns';

export function formatRougingDate(value: string | null) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function totalRougingCount(values: Array<string | null>) {
  const millis = values.reduce((total, value) => {
    if (value == null) return total;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return total;
    return total + Math.round(parsed * 1000);
  }, 0);

  return (millis / 1000).toFixed(2);
}

/** Sums registered field acres once per field id (avoids double-counting repeat rougings). */
export function sumUniqueFieldAcres(
  rougings: Array<{ field: { id: string; acres: string } }>,
): number {
  const seen = new Set<string>();
  let millis = 0;

  for (const rouging of rougings) {
    if (seen.has(rouging.field.id)) continue;
    seen.add(rouging.field.id);
    const parsed = Number(rouging.field.acres);
    if (!Number.isFinite(parsed)) continue;
    millis += Math.round(parsed * 1000);
  }

  return millis / 1000;
}
