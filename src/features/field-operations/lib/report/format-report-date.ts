import { format, parseISO } from 'date-fns';

/** Same display style as seed contract / requisition / dispatch reports: `7 Mar 2026`. */
export function formatActivityReportDate(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatActivityReportDateTime(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy, h:mm a');
}
