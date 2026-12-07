import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedSizeAcreRate } from '@/features/seed-dispatch/lib/overview-totals';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export type AwaitingDeliveryLot = {
  id: string;
  contractId: string;
  requisitionId: string;
  farmerName: string;
  stationName: string;
  varietyName: string;
  deliveryDate: string;
  remarks: string | null;
  isAcresBased: boolean;
  approvedQuantity: number;
  dispatchedQuantity: number;
  remainingQuantity: number;
  fulfillmentPercent: number;
};

export type AwaitingLotsSummary = {
  bags: number;
  acres: string;
  lotCount: number;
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

function lotFulfillmentPercent(approved: number, dispatched: number) {
  if (approved <= 0) return 0;
  return Math.min(100, Math.round((dispatched / approved) * 100));
}

function usageByRequisitionId(dispatches: SeedDispatch[], seedSizes: SeedSizeAcreRate[]) {
  const rates = bagsPerAcreByVariety(seedSizes);
  const usage = new Map<string, { bags: number; acresCents: number }>();

  for (const dispatch of dispatches) {
    if (dispatch.status === 'NULL') continue;

    for (const stop of dispatch.dispatchRequisitions) {
      const requisitionId = stop.requisition?.id;
      if (!requisitionId) continue;

      const current = usage.get(requisitionId) ?? { bags: 0, acresCents: 0 };
      const varietyId = stop.contract.variety?.id;

      for (const line of stop.sizeLines) {
        if (line.bagQuantity === 0) continue;
        current.bags += line.bagQuantity;
        const acresCents = acresCentsForBags(
          line.bagQuantity,
          varietyId ? rates.get(rateKey(varietyId, line.size.name)) : undefined,
        );
        if (acresCents != null) current.acresCents += acresCents;
      }

      usage.set(requisitionId, current);
    }
  }

  return usage;
}

export function buildAwaitingLots(
  contracts: SeedContract[],
  dispatches: SeedDispatch[],
  seedSizes: SeedSizeAcreRate[] = [],
): AwaitingDeliveryLot[] {
  const usage = usageByRequisitionId(dispatches, seedSizes);
  const lots: AwaitingDeliveryLot[] = [];

  for (const contract of contracts) {
    for (const requisition of contract.requisitions) {
      if (requisition.status !== 'APPROVED') continue;

      const isAcresBased = acresToCents(requisition.acres) != null && Number(requisition.acres) > 0;
      const approvedBags = requisition.bags ?? 0;
      const approvedAcresCents = acresToCents(requisition.acres) ?? 0;
      const approvedQuantity = isAcresBased ? approvedAcresCents / 100 : approvedBags;
      if (approvedQuantity <= 0) continue;

      const used = usage.get(requisition.id) ?? { bags: 0, acresCents: 0 };
      const dispatchedQuantity = isAcresBased ? used.acresCents / 100 : used.bags;
      const remainingQuantity = isAcresBased
        ? Math.max(0, Number((approvedQuantity - dispatchedQuantity).toFixed(2)))
        : Math.max(0, approvedQuantity - dispatchedQuantity);

      lots.push({
        id: requisition.id,
        contractId: contract.id,
        requisitionId: requisition.id,
        farmerName: contract.farmer.name,
        stationName: contract.farmer.station.name,
        varietyName: contract.variety.name,
        deliveryDate: requisition.deliveryDate,
        remarks: contract.remarks,
        isAcresBased,
        approvedQuantity,
        dispatchedQuantity: isAcresBased
          ? Number(dispatchedQuantity.toFixed(2))
          : dispatchedQuantity,
        remainingQuantity,
        fulfillmentPercent: lotFulfillmentPercent(approvedQuantity, dispatchedQuantity),
      });
    }
  }

  return lots.sort((left, right) => {
    const byDate = left.deliveryDate.localeCompare(right.deliveryDate);
    if (byDate !== 0) return byDate;
    return left.farmerName.localeCompare(right.farmerName);
  });
}

export function isFulfilledDeliveryLot(lot: AwaitingDeliveryLot) {
  return lot.remainingQuantity <= 0;
}

export function partitionDeliveryLots(lots: AwaitingDeliveryLot[]) {
  const active: AwaitingDeliveryLot[] = [];
  const fulfilled: AwaitingDeliveryLot[] = [];

  for (const lot of lots) {
    if (isFulfilledDeliveryLot(lot)) fulfilled.push(lot);
    else active.push(lot);
  }

  return { active, fulfilled };
}

export function summarizeAwaitingLots(lots: AwaitingDeliveryLot[]): AwaitingLotsSummary {
  let bags = 0;
  let acresCents = 0;

  for (const lot of lots) {
    if (lot.isAcresBased) acresCents += Math.round(lot.remainingQuantity * 100);
    else bags += Math.trunc(lot.remainingQuantity);
  }

  return {
    bags,
    acres: centsToAcres(acresCents),
    lotCount: lots.length,
  };
}

export function matchesAwaitingSearch(lot: AwaitingDeliveryLot, query: string) {
  const haystack = [lot.farmerName, lot.stationName, lot.varietyName, lot.remarks]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

const quantityFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const bagFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function formatAwaitingQuantity(value: number, fractionDigits: 0 | 2 = 2) {
  return (fractionDigits === 0 ? bagFormatter : quantityFormatter).format(value);
}

export function awaitingQuantityLabel(lot: AwaitingDeliveryLot, value: number) {
  return lot.isAcresBased
    ? `${formatAwaitingQuantity(value)} acres`
    : `${formatAwaitingQuantity(value, 0)} ${value === 1 ? 'bag' : 'bags'}`;
}
