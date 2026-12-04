import {
  acresFromBags,
  formatDecimal,
  isAcresBasedRequisition,
  parseDecimal,
  round2,
} from '@/features/seed-dispatch/create/lib/quantity';
import type { DispatchableRequisition } from '@/features/seed-dispatch/create/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import type { SeedRequisition } from '@/features/seed-requisition/types';

type AcreRate = {
  varietyId: string;
  name: string;
  seedBagsPerAcre: number | null;
};

function localCalendarDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function deliveryCalendarDay(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

function bagsPerAcre(sizes: AcreRate[], varietyId: string, sizeName: string) {
  return (
    sizes.find((size) => size.varietyId === varietyId && size.name === sizeName)?.seedBagsPerAcre ??
    0
  );
}

function usageByRequisitionId(dispatches: SeedDispatch[], sizes: AcreRate[]) {
  const usage = new Map<string, { bags: number; acres: number }>();

  for (const dispatch of dispatches) {
    if (dispatch.status === 'NULL') continue;
    for (const stop of dispatch.dispatchRequisitions) {
      const requisitionId = stop.requisition?.id;
      if (!requisitionId) continue;
      const current = usage.get(requisitionId) ?? { bags: 0, acres: 0 };
      for (const line of stop.sizeLines) {
        current.bags += line.bagQuantity;
        current.acres = round2(
          current.acres +
            acresFromBags(
              line.bagQuantity,
              bagsPerAcre(sizes, stop.contract.variety.id, line.size.name),
            ),
        );
      }
      usage.set(requisitionId, current);
    }
  }

  return usage;
}

export function mapApprovedRequisitions(
  requisitions: SeedRequisition[],
  dispatches: SeedDispatch[],
  sizes: AcreRate[],
): DispatchableRequisition[] {
  const usage = usageByRequisitionId(dispatches, sizes);
  const today = localCalendarDay(new Date());
  const lots: DispatchableRequisition[] = [];

  for (const requisition of requisitions) {
    if (requisition.status !== 'APPROVED') continue;

    const acres = requisition.acres?.trim() ? requisition.acres : null;
    const quantityRow = {
      acres,
      seedBagsInitialQuantity: requisition.bags != null ? String(requisition.bags) : null,
    };
    const isAcresBased = isAcresBasedRequisition(quantityRow);
    const approvedQuantity = isAcresBased ? parseDecimal(acres) : (requisition.bags ?? 0);
    if (approvedQuantity <= 0) continue;

    const dispatched = usage.get(requisition.id) ?? { bags: 0, acres: 0 };
    const dispatchedQuantity = isAcresBased ? round2(dispatched.acres) : dispatched.bags;
    const remaining = isAcresBased
      ? Math.max(0, round2(approvedQuantity - dispatchedQuantity))
      : Math.max(0, approvedQuantity - dispatchedQuantity);
    if (remaining <= 0) continue;

    const deliveryDate = deliveryCalendarDay(requisition.deliveryDate);
    const isToday = deliveryDate === today;
    const fulfilledAgainstCap = Math.max(0, round2(approvedQuantity - remaining));

    lots.push({
      id: requisition.id,
      requisitionId: requisition.contract.id,
      deliveryDate,
      farmer: {
        name: requisition.contract.farmer.name,
        accountNumber: null,
      },
      varietyId: requisition.contract.variety.id,
      variety: {
        name: requisition.contract.variety.name,
      },
      acres: isAcresBased ? formatDecimal(approvedQuantity) : null,
      seedBagsInitialQuantity: isAcresBased ? null : String(approvedQuantity),
      fulfilledQuantity: isAcresBased ? '0' : formatDecimal(fulfilledAgainstCap),
      fulfilledAcres: isAcresBased ? formatDecimal(fulfilledAgainstCap) : '0',
      remarks: requisition.contract.remarks,
      requisitionDate: deliveryDate,
      dueTodayAcres: isToday && isAcresBased ? formatDecimal(remaining) : null,
      dueTodayBags: isToday && !isAcresBased ? remaining : null,
      remainingQuantity: isAcresBased ? formatDecimal(remaining) : String(remaining),
      initialQuantity: isAcresBased ? formatDecimal(approvedQuantity) : String(approvedQuantity),
      isAcresBased,
    });
  }

  return lots;
}
