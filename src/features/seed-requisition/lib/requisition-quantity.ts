import {
  type ContractedAreaAnalytics,
  computeQuantityAnalytics,
} from '@/features/seed-contract/lib/contracted-area';
import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedRequisition } from '@/features/seed-requisition/types';

export function computeRequisitionedArea(requisitions: SeedRequisition[]): ContractedAreaAnalytics {
  return computeQuantityAnalytics(
    requisitions.map((requisition) => ({
      status: requisition.status,
      acres: requisition.acres,
      bags: requisition.bags,
      station: requisition.contract.farmer.station,
      variety: requisition.contract.variety,
    })),
  );
}

export function sumRequisitionBags(requisitions: SeedRequisition[]) {
  return requisitions.reduce((total, requisition) => total + (requisition.bags ?? 0), 0);
}

export function sumRequisitionAcres(requisitions: SeedRequisition[]) {
  const cents = requisitions.reduce((total, requisition) => {
    if (requisition.acres == null) return total;
    const value = Number(requisition.acres);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);

  return (cents / 100).toFixed(2);
}

export type ContractRemainder = {
  bags: number | null;
  acres: string | null;
};

function acresToCents(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 100);
}

export type ContractQuantityUnit = 'bags' | 'acres';

export type AvailableContractQuantity = {
  unit: ContractQuantityUnit;
  total: number;
  remaining: number;
};

/** Remaining capacity for a contract, excluding REJECTED lines and an optional edit target. */
export function availableContractQuantity(
  contract: SeedContract,
  options?: { excludeRequisitionId?: string },
): AvailableContractQuantity | null {
  const unit: ContractQuantityUnit | null =
    contract.requestedBags != null ? 'bags' : contract.requestedAcres != null ? 'acres' : null;
  if (!unit) return null;

  const total =
    unit === 'bags' ? (contract.requestedBags ?? 0) : Number(contract.requestedAcres ?? 0);
  if (!Number.isFinite(total)) return null;

  let scheduled = 0;
  for (const requisition of contract.requisitions) {
    if (requisition.status === 'REJECTED') continue;
    if (options?.excludeRequisitionId && requisition.id === options.excludeRequisitionId) continue;
    if (unit === 'bags') {
      scheduled += requisition.bags ?? 0;
    } else {
      const acresCents = acresToCents(requisition.acres);
      if (acresCents != null) scheduled += acresCents / 100;
    }
  }

  const remaining =
    unit === 'bags'
      ? total - scheduled
      : Number((Math.round(total * 100) - Math.round(scheduled * 100)) / 100);

  return { unit, total, remaining };
}

/** Contracted quantity minus non-rejected requisitions already entered for that contract. */
export function contractRemainders(contracts: SeedContract[]) {
  const remainders = new Map<string, ContractRemainder>();

  for (const contract of contracts) {
    let requestedBags = 0;
    let requestedAcresCents = 0;

    for (const requisition of contract.requisitions) {
      if (requisition.status === 'REJECTED') continue;
      if (requisition.bags != null) requestedBags += requisition.bags;
      const acresCents = acresToCents(requisition.acres);
      if (acresCents != null) requestedAcresCents += acresCents;
    }

    const contractAcresCents = acresToCents(contract.requestedAcres);
    remainders.set(contract.id, {
      bags: contract.requestedBags == null ? null : contract.requestedBags - requestedBags,
      acres:
        contractAcresCents == null
          ? null
          : ((contractAcresCents - requestedAcresCents) / 100).toFixed(2),
    });
  }

  return remainders;
}
