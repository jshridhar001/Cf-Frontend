import { format, parseISO } from 'date-fns';

export function formatIrrigationDate(value: string | null) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}
