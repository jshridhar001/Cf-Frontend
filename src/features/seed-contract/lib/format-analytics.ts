const numberFormat = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});

const wholeFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function formatAcres(value: number): string {
  return numberFormat.format(value);
}

export function formatCount(value: number): string {
  return wholeFormat.format(value);
}

export function formatPct(value: number): string {
  return `${numberFormat.format(value)}%`;
}
