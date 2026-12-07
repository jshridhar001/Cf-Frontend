import type { SeedContract } from '@/features/seed-contract/types';
import {
  buildAwaitingLots,
  partitionDeliveryLots,
  summarizeAwaitingLots,
} from '@/features/seed-dispatch/lib/awaiting-lots';
import type { SeedSizeAcreRate } from '@/features/seed-dispatch/lib/overview-totals';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export type DispatchQuantityTotals = {
  bags: number;
  acres: string;
  lotCount?: number;
};

export type DispatchOverviewSummary = {
  contracted: DispatchQuantityTotals;
  requested: DispatchQuantityTotals;
  dispatched: DispatchQuantityTotals;
  awaiting: DispatchQuantityTotals;
};

function acresToCents(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 100);
}

function centsToAcres(cents: number) {
  return (cents / 100).toFixed(2);
}

function rateKey(varietyId: string, sizeName: string) {
  return `${varietyId}:${sizeName}`;
}

function bagsPerAcreByVariety(seedSizes: SeedSizeAcreRate[]) {
  const rates = new Map<string, number>();
  for (const size of seedSizes) {
    if (size.seedBagsPerAcre == null || size.seedBagsPerAcre === 0) continue;
    rates.set(rateKey(size.varietyId, size.name), size.seedBagsPerAcre);
  }
  return rates;
}

function acresCentsForBags(bags: number, bagsPerAcre: number | undefined) {
  if (bagsPerAcre == null) return null;
  return Math.round((bags / bagsPerAcre) * 100);
}

function countedDispatches(dispatches: SeedDispatch[], includeInTransit: boolean) {
  return dispatches.filter((dispatch) => {
    if (dispatch.status === 'NULL') return false;
    if (!includeInTransit && dispatch.status === 'IN_TRANSIT') return false;
    return true;
  });
}

function emptyTotals(withLots = false): DispatchQuantityTotals {
  return withLots ? { bags: 0, acres: '0.00', lotCount: 0 } : { bags: 0, acres: '0.00' };
}

export function computeDispatchOverviewSummary(
  contracts: SeedContract[],
  dispatches: SeedDispatch[],
  seedSizes: SeedSizeAcreRate[] = [],
  includeInTransit = false,
): DispatchOverviewSummary {
  const contracted = emptyTotals();
  const requested = emptyTotals();
  let contractedAcresCents = 0;
  let requestedAcresCents = 0;
  let hasContractedAcres = false;
  let hasRequestedAcres = false;

  for (const contract of contracts) {
    if (contract.requestedBags != null) contracted.bags += contract.requestedBags;
    const contractAcres = acresToCents(contract.requestedAcres);
    if (contractAcres != null) {
      hasContractedAcres = true;
      contractedAcresCents += contractAcres;
    }

    for (const requisition of contract.requisitions) {
      if (requisition.status === 'REJECTED') continue;
      if (requisition.bags != null) requested.bags += requisition.bags;
      const acres = acresToCents(requisition.acres);
      if (acres != null) {
        hasRequestedAcres = true;
        requestedAcresCents += acres;
      }
    }
  }

  contracted.acres = hasContractedAcres ? centsToAcres(contractedAcresCents) : '0.00';
  requested.acres = hasRequestedAcres ? centsToAcres(requestedAcresCents) : '0.00';

  const dispatched = emptyTotals();
  let dispatchedAcresCents = 0;
  let hasDispatchedAcres = false;
  const rates = bagsPerAcreByVariety(seedSizes);

  for (const dispatch of countedDispatches(dispatches, includeInTransit)) {
    for (const stop of dispatch.dispatchRequisitions) {
      const varietyId = stop.contract.variety?.id;
      for (const line of stop.sizeLines) {
        if (line.bagQuantity === 0) continue;
        dispatched.bags += line.bagQuantity;
        const acresCents = acresCentsForBags(
          line.bagQuantity,
          varietyId ? rates.get(rateKey(varietyId, line.size.name)) : undefined,
        );
        if (acresCents != null) {
          hasDispatchedAcres = true;
          dispatchedAcresCents += acresCents;
        }
      }
    }
  }

  dispatched.acres = hasDispatchedAcres ? centsToAcres(dispatchedAcresCents) : '0.00';

  const { active } = partitionDeliveryLots(buildAwaitingLots(contracts, dispatches, seedSizes));
  const awaitingSummary = summarizeAwaitingLots(active);

  return {
    contracted,
    requested,
    dispatched,
    awaiting: {
      bags: awaitingSummary.bags,
      acres: awaitingSummary.acres,
      lotCount: awaitingSummary.lotCount,
    },
  };
}

export function formatDispatchSummaryBags(bags: number) {
  return String(bags);
}

export function formatDispatchSummaryAcres(acres: string) {
  return acres;
}
