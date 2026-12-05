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
