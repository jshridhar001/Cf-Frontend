/** Round and format a number with at most 2 decimal places (no grouping). */
export function formatUpTo2Decimals(value: number | string): string {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return String(value);
  return (Math.round(n * 100) / 100).toLocaleString('en-US', {
    maximumFractionDigits: 2,
    useGrouping: false,
  });
}
