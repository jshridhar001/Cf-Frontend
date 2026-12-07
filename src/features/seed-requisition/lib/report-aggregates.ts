import type { SeedContract } from '@/features/seed-contract/types';
import type { ContractRequestRow } from '@/features/seed-requisition/lib/contract-request-rows';
import { contractRemainders } from '@/features/seed-requisition/lib/requisition-quantity';

export function bagsValue(value: number | null | undefined) {
  if (value == null) return 0;
  return Number.isFinite(value) ? value : 0;
}

export function acresValue(value: string | number | null | undefined) {
  if (value == null || value === '') return 0;
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatReportBags(value: number) {
  return value.toLocaleString('en-IN');
}

export function formatReportAcres(value: number) {
  return (Math.round(value * 100) / 100).toFixed(2);
}

function uniqueContracts(rows: ContractRequestRow[]): SeedContract[] {
  const byId = new Map<string, SeedContract>();
  for (const row of rows) {
    byId.set(row.contract.id, row.contract);
  }
  return [...byId.values()];
}

export function sumRequestRowBags(rows: ContractRequestRow[]) {
  return rows.reduce((total, row) => total + bagsValue(row.requisition?.bags), 0);
}

export function sumRequestRowAcres(rows: ContractRequestRow[]) {
  const cents = rows.reduce(
    (total, row) => total + Math.round(acresValue(row.requisition?.acres) * 100),
    0,
  );
  return cents / 100;
}

export function sumContractBagsFromRows(rows: ContractRequestRow[]) {
  return uniqueContracts(rows).reduce(
    (total, contract) => total + bagsValue(contract.requestedBags),
    0,
  );
}

export function sumContractAcresFromRows(rows: ContractRequestRow[]) {
  const cents = uniqueContracts(rows).reduce(
    (total, contract) => total + Math.round(acresValue(contract.requestedAcres) * 100),
    0,
  );
  return cents / 100;
}

export function sumRemainingBagsFromRows(rows: ContractRequestRow[]) {
  const remainders = contractRemainders(uniqueContracts(rows));
  let total = 0;
  for (const remainder of remainders.values()) {
    total += bagsValue(remainder.bags);
  }
  return total;
}

export function sumRemainingAcresFromRows(rows: ContractRequestRow[]) {
  const remainders = contractRemainders(uniqueContracts(rows));
  let cents = 0;
  for (const remainder of remainders.values()) {
    cents += Math.round(acresValue(remainder.acres) * 100);
  }
  return cents / 100;
}

export function formatAggregatedNumber(
  value: unknown,
  formatter: (value: number) => string,
): string {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return formatter(0);
  return formatter(numeric);
}
