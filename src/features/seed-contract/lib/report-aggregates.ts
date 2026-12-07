import type { SeedContract } from '@/features/seed-contract/types';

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

export function sumContractBags(contracts: SeedContract[]) {
  return contracts.reduce((total, contract) => total + bagsValue(contract.requestedBags), 0);
}

export function sumContractAcres(contracts: SeedContract[]) {
  const cents = contracts.reduce(
    (total, contract) => total + Math.round(acresValue(contract.requestedAcres) * 100),
    0,
  );
  return cents / 100;
}

export function sumFulfilledBags(contracts: SeedContract[]) {
  return contracts.reduce((total, contract) => total + bagsValue(contract.fulfilledBags), 0);
}

export function sumFulfilledAcres(contracts: SeedContract[]) {
  const cents = contracts.reduce(
    (total, contract) => total + Math.round(acresValue(contract.fulfilledAcres) * 100),
    0,
  );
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
