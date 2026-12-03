import { format, parseISO } from 'date-fns';
import type { ColdStorageGatePass, ColdStorageGatePassStatus } from '@/features/cold-storage/types';

export function formatGatePassDate(value: string | null | undefined) {
  if (!value) return null;
  const date = parseISO(value.slice(0, 10));
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'd MMM yyyy');
}

export function formatGatePassStatus(status: ColdStorageGatePassStatus) {
  return status === 'ACTIVE' ? 'Active' : 'Null';
}

export function totalGatePassQuantity(gatePasses: Pick<ColdStorageGatePass, 'quantity'>[]) {
  return gatePasses.reduce((total, gatePass) => total + gatePass.quantity, 0);
}
