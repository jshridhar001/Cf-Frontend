import type { FarmerField } from '@/features/farmer-profile/fields/types';
import type {
  ApiFarmerProfile,
  ProfileDispatch,
  ProfileDispatchStop,
  ProfileRequisition,
} from '@/features/farmer-profile/types';
import { formatFarmerAccountType } from '@/features/master/farmers/types';
import type {
  SeedContract,
  SeedContractFarmer,
  SeedContractRequisition,
} from '@/features/seed-contract/types';
import type {
  SeedDispatch,
  SeedDispatchContract,
  SeedDispatchRequisition,
  SeedDispatchStop,
} from '@/features/seed-dispatch/types';

export type FarmerProfileSummary = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string;
  aadharNumber: string | null;
  panNumber: string | null;
  station: string | null;
  village: string | null;
  family: string | null;
  accountTypeLabel: string;
};

export type FarmerProfileStats = {
  contractedAcres: string;
  contractedExtraBags: number;
  requisitionedAcres: string;
  requisitionedExtraBags: number;
  dispatchedBags: number;
  inTransitBags: number;
  receivedBags: number;
  /** @deprecated Prefer `receivedBags`; kept for family profile cards. */
  bagsReceived: number;
  requisitionCount: number;
  approvedRequisitionCount: number;
  dispatchCount: number;
  deliveredDispatchCount: number;
  fieldCount: number;
  fieldAcres: string;
  contractLabel: string;
};

export type FarmerProfileView = {
  farmer: FarmerProfileSummary;
  contracts: SeedContract[];
  dispatches: SeedDispatch[];
  fields: FarmerField[];
  stats: FarmerProfileStats;
};

function toContractFarmer(profile: ApiFarmerProfile): SeedContractFarmer {
  return {
    id: profile.id,
    name: profile.name,
    station: {
      id: profile.station?.id ?? profile.stationId ?? '',
      name: profile.station?.name ?? '—',
    },
    family: profile.family ? { id: profile.family.id, name: profile.family.name } : null,
  };
}

function toContractRequisition(requisition: ProfileRequisition): SeedContractRequisition {
  return { ...requisition, createdBy: null };
}

function groupRequisitionsByContract(requisitions: ProfileRequisition[]) {
  const byContract = new Map<string, SeedContractRequisition[]>();
  for (const requisition of requisitions) {
    const list = byContract.get(requisition.contractId) ?? [];
    list.push(toContractRequisition(requisition));
    byContract.set(requisition.contractId, list);
  }
  return byContract;
}

function toDispatchStop(
  stop: ProfileDispatchStop,
  contracts: Map<string, SeedDispatchContract>,
  requisitions: Map<string, ProfileRequisition>,
): SeedDispatchStop | null {
  const contract = contracts.get(stop.contractId);
  if (!contract) return null;

  let requisition: SeedDispatchRequisition | null = null;
  if (stop.requisitionId) {
    const full = requisitions.get(stop.requisitionId);
    if (full) {
      requisition = { ...full, createdBy: null };
    } else if (stop.requisition) {
      requisition = {
        ...stop.requisition,
        approvedById: null,
        rejectedById: null,
        rejectionRemarks: null,
        approvedAt: null,
        rejectedAt: null,
        createdAt: '',
        createdBy: null,
      };
    }
  }

  return {
    id: stop.id,
    status: stop.status,
    otpSentAt: stop.otpSentAt,
    otpVerifiedAt: stop.otpVerifiedAt,
    receivedAt: stop.receivedAt,
    receivedById: stop.receivedById,
    contract,
    requisition,
    sizeLines: stop.sizeLines.map((line) => ({
      id: line.id,
      bagQuantity: line.bagQuantity,
      facility: line.facility,
      size: line.size,
      generation: line.generation,
    })),
  };
}

function toSeedDispatch(
  dispatch: ProfileDispatch,
  contracts: Map<string, SeedDispatchContract>,
  requisitions: Map<string, ProfileRequisition>,
): SeedDispatch {
  const { stops, createdById, ...rest } = dispatch;
  void createdById;
  return {
    ...rest,
    createdBy: null,
    dispatchRequisitions: stops.flatMap((stop) => {
      const mapped = toDispatchStop(stop, contracts, requisitions);
      return mapped ? [mapped] : [];
    }),
  };
}

function toNumber(value: string | number | null | undefined): number {
  if (value == null || value === '') return 0;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatAcres(total: number) {
  return (Math.round(total * 100) / 100).toFixed(2);
}

function sumFieldAcres(fields: FarmerField[]) {
  const hundredths = fields.reduce((total, field) => {
    const value = Number(field.acres);
    return Number.isFinite(value) ? total + Math.round(value * 100) : total;
  }, 0);
  return (hundredths / 100).toFixed(2);
}

function contractLabel(contracts: SeedContract[]) {
  const names = [...new Set(contracts.map((contract) => contract.variety.name))];
  return names.length > 0 ? names.join(' · ') : '—';
}

function sumStopBags(
  dispatches: SeedDispatch[],
  stopStatus: 'PENDING' | 'RECEIVED' | 'ALL',
) {
  return dispatches.reduce((total, dispatch) => {
    if (dispatch.status === 'NULL') return total;
    return (
      total +
      dispatch.dispatchRequisitions.reduce((stopTotal, stop) => {
        if (stopStatus !== 'ALL' && stop.status !== stopStatus) return stopTotal;
        return (
          stopTotal +
          stop.sizeLines.reduce((lineTotal, line) => lineTotal + line.bagQuantity, 0)
        );
      }, 0)
    );
  }, 0);
}

function buildFunnelStats(
  contracts: SeedContract[],
  requisitions: ProfileRequisition[],
  dispatches: SeedDispatch[],
  fields: FarmerField[],
): Omit<FarmerProfileStats, 'contractLabel'> {
  const activeContracts = contracts.filter((contract) => contract.status !== 'REJECTED');
  const liveRequisitions = requisitions.filter((requisition) => requisition.status !== 'REJECTED');

  const contractedExtraBags = activeContracts.reduce(
    (total, contract) => total + toNumber(contract.requestedBags),
    0,
  );
  const contractedAcres = activeContracts.reduce(
    (total, contract) =>
      contract.requestedBags != null ? total : total + toNumber(contract.requestedAcres),
    0,
  );

  const requisitionedExtraBags = liveRequisitions.reduce(
    (total, requisition) => total + toNumber(requisition.bags),
    0,
  );
  const requisitionedAcres = liveRequisitions.reduce(
    (total, requisition) =>
      requisition.bags != null ? total : total + toNumber(requisition.acres),
    0,
  );

  const inTransitBags = sumStopBags(dispatches, 'PENDING');
  const receivedBags = sumStopBags(dispatches, 'RECEIVED');
  const dispatchedBags = sumStopBags(dispatches, 'ALL');

  return {
    contractedAcres: formatAcres(contractedAcres),
    contractedExtraBags,
    requisitionedAcres: formatAcres(requisitionedAcres),
    requisitionedExtraBags,
    dispatchedBags,
    inTransitBags,
    receivedBags,
    bagsReceived: receivedBags,
    requisitionCount: requisitions.length,
    approvedRequisitionCount: requisitions.filter(
      (requisition) => requisition.status === 'APPROVED',
    ).length,
    dispatchCount: dispatches.length,
    deliveredDispatchCount: dispatches.filter((dispatch) => dispatch.status === 'DELIVERED')
      .length,
    fieldCount: fields.length,
    fieldAcres: sumFieldAcres(fields),
  };
}

export function toFarmerProfileView(profile: ApiFarmerProfile): FarmerProfileView {
  const farmer = toContractFarmer(profile);
  const requisitionsByContract = groupRequisitionsByContract(profile.requisitions);
  const requisitionById = new Map(
    profile.requisitions.map((requisition) => [requisition.id, requisition]),
  );

  const contracts: SeedContract[] = profile.seedContracts.map((contract) => ({
    id: contract.id,
    status: contract.status,
    requestedBags: contract.requestedBags,
    requestedAcres: contract.requestedAcres,
    fulfilledBags: contract.fulfilledBags,
    fulfilledAcres: contract.fulfilledAcres,
    requisitionDate: contract.requisitionDate,
    contractDate: contract.contractDate,
    engContractUrl: contract.engContractUrl,
    hindiContractUrl: contract.hindiContractUrl,
    remarks: contract.remarks,
    createdAt: contract.createdAt,
    updatedAt: contract.updatedAt,
    farmer,
    variety: { id: contract.variety.id, name: contract.variety.name },
    expectedSize: contract.expectedSize
      ? { id: contract.expectedSize.id, name: contract.expectedSize.name }
      : null,
    createdBy: contract.createdBy,
    requisitions: requisitionsByContract.get(contract.id) ?? [],
  }));

  const dispatchContracts = new Map<string, SeedDispatchContract>(
    contracts.map(({ requisitions: _requisitions, ...contract }) => [contract.id, contract]),
  );

  const dispatches = profile.dispatches.map((dispatch) =>
    toSeedDispatch(dispatch, dispatchContracts, requisitionById),
  );

  const fields: FarmerField[] = profile.fields.map((field) => ({ ...field }));

  return {
    farmer: {
      id: profile.id,
      name: profile.name,
      accountNumber: profile.accountNumber,
      mobileNumber: profile.mobileNumber,
      aadharNumber: profile.aadharNumber,
      panNumber: profile.panNumber,
      station: profile.station?.name ?? null,
      village: profile.village?.name ?? null,
      family: profile.family?.name ?? null,
      accountTypeLabel: formatFarmerAccountType(profile.accountType),
    },
    contracts,
    dispatches,
    fields,
    stats: {
      ...buildFunnelStats(contracts, profile.requisitions, dispatches, fields),
      contractLabel: contractLabel(contracts),
    },
  };
}
