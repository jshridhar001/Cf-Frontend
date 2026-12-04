import type { ApiFamilyProfile } from '@/features/family-profile/types';
import {
  type FarmerProfileStats,
  toFarmerProfileView,
} from '@/features/farmer-profile/lib/to-profile-view';
import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

export type FamilySummary = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string | null;
  station: string | null;
  village: string | null;
  memberCount: number;
  primaryName: string | null;
};

export type FamilyMemberRow = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string;
  accountTypeLabel: string;
  station: string | null;
};

export type FamilyView = {
  family: FamilySummary;
  members: FamilyMemberRow[];
  contracts: SeedContract[];
  dispatches: SeedDispatch[];
  fields: FarmerField[];
  stats: FarmerProfileStats;
};

/** Latest dispatch date first. Dispatches without a date go last. */
function compareDispatches(left: SeedDispatch, right: SeedDispatch) {
  if (left.dispatchDate && right.dispatchDate && left.dispatchDate !== right.dispatchDate) {
    return left.dispatchDate < right.dispatchDate ? 1 : -1;
  }
  if (left.dispatchDate && !right.dispatchDate) return -1;
  if (!left.dispatchDate && right.dispatchDate) return 1;
  if (left.createdAt === right.createdAt) return 0;
  return left.createdAt < right.createdAt ? 1 : -1;
}

/**
 * A truck shared by two family members comes back once per member. Combine those
 * into a single dispatch that carries every member's stops.
 */
function mergeDispatches(dispatches: SeedDispatch[]): SeedDispatch[] {
  const byId = new Map<string, SeedDispatch>();
  for (const dispatch of dispatches) {
    const existing = byId.get(dispatch.id);
    if (!existing) {
      byId.set(dispatch.id, {
        ...dispatch,
        dispatchRequisitions: [...dispatch.dispatchRequisitions],
      });
      continue;
    }
    existing.dispatchRequisitions.push(...dispatch.dispatchRequisitions);
  }
  return [...byId.values()].sort(compareDispatches);
}

function sumAcres(fields: FarmerField[]) {
  const hundredths = fields.reduce((total, field) => {
    const value = Number(field.acres);
    return Number.isFinite(value) ? total + Math.round(value * 100) : total;
  }, 0);
  return (hundredths / 100).toFixed(2);
}

function bagsReceived(dispatches: SeedDispatch[]) {
  return dispatches.reduce(
    (total, dispatch) =>
      total +
      dispatch.dispatchRequisitions.reduce(
        (stopTotal, stop) =>
          stop.status === 'RECEIVED'
            ? stopTotal +
              stop.sizeLines.reduce((lineTotal, line) => lineTotal + line.bagQuantity, 0)
            : stopTotal,
        0,
      ),
    0,
  );
}

function contractLabel(contracts: SeedContract[]) {
  const names = [...new Set(contracts.map((contract) => contract.variety.name))];
  return names.length > 0 ? names.join(' · ') : '—';
}

export function toFamilyView(profile: ApiFamilyProfile): FamilyView {
  const memberViews = profile.members.map((member) => toFarmerProfileView(member));
  const primary = memberViews[0]?.farmer;

  const contracts = memberViews.flatMap((view) => view.contracts);
  const fields = memberViews.flatMap((view) => view.fields);
  const dispatches = mergeDispatches(memberViews.flatMap((view) => view.dispatches));

  return {
    family: {
      id: profile.id,
      name: profile.name,
      accountNumber: profile.accountNumber,
      mobileNumber: primary?.mobileNumber ?? null,
      station: profile.station?.name ?? primary?.station ?? null,
      village: primary?.village ?? null,
      memberCount: profile.members.length,
      primaryName: primary?.name ?? null,
    },
    members: memberViews.map(({ farmer }) => ({
      id: farmer.id,
      name: farmer.name,
      accountNumber: farmer.accountNumber,
      mobileNumber: farmer.mobileNumber,
      accountTypeLabel: farmer.accountTypeLabel,
      station: farmer.station,
    })),
    contracts,
    dispatches,
    fields,
    stats: {
      bagsReceived: bagsReceived(dispatches),
      requisitionCount: memberViews.reduce((total, view) => total + view.stats.requisitionCount, 0),
      approvedRequisitionCount: memberViews.reduce(
        (total, view) => total + view.stats.approvedRequisitionCount,
        0,
      ),
      dispatchCount: dispatches.length,
      deliveredDispatchCount: dispatches.filter((dispatch) => dispatch.status === 'DELIVERED')
        .length,
      fieldCount: fields.length,
      fieldAcres: sumAcres(fields),
      contractLabel: contractLabel(contracts),
    },
  };
}
