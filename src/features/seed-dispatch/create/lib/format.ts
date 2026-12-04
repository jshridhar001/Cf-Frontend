import { parseDecimal } from '@/features/seed-dispatch/create/lib/quantity';

const quantityFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const bagFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function formatDispatchDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatAwaitingQuantity(value: number, fractionDigits: 0 | 2 = 2) {
  return (fractionDigits === 0 ? bagFormatter : quantityFormatter).format(value);
}

export function formatDueTodayQuantity(line: { acres: string | null; bags: number | null } | null) {
  if (!line) return '';
  if (line.bags != null) {
    const bags = line.bags;
    return `${formatAwaitingQuantity(bags, 0)} ${bags === 1 ? 'bag' : 'bags'}`;
  }
  if (line.acres != null && line.acres !== '') {
    const acres = parseDecimal(line.acres);
    return `${formatAwaitingQuantity(acres)} ${acres === 1 ? 'acre' : 'acres'}`;
  }
  return '';
}
