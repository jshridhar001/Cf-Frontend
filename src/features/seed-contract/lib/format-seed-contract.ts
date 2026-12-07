import { format, parseISO } from 'date-fns';
import type { SeedContractStatus } from '@/features/seed-contract/types';

export function formatContractDate(value: string | null) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatContractDateTime(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy, h:mm a');
}

export function formatSeedContractStatus(status: SeedContractStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
