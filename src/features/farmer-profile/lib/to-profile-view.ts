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
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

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
  return { ...requisition };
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
      requisition = { ...full };
    } else if (stop.requisition) {
      requisition = {
        ...stop.requisition,
        approvedById: null,
        rejectedById: null,
        rejectionRemarks: null,
        approvedAt: null,
        rejectedAt: null,
        createdAt: '',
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
  const { stops, ...rest } = dispatch;
  return {
    ...rest,
    dispatchRequisitions: stops.flatMap((stop) => {
      const mapped = toDispatchStop(stop, contracts, requisitions);
      return mapped ? [mapped] : [];
    }),
  };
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
    createdById: contract.createdById,
    createdAt: contract.createdAt,
    updatedAt: contract.updatedAt,
    farmer,
    variety: { id: contract.variety.id, name: contract.variety.name },
    expectedSize: contract.expectedSize
      ? { id: contract.expectedSize.id, name: contract.expectedSize.name }
      : null,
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
      bagsReceived: bagsReceived(dispatches),
      requisitionCount: profile.requisitions.length,
      approvedRequisitionCount: profile.requisitions.filter(
        (requisition) => requisition.status === 'APPROVED',
      ).length,
      dispatchCount: dispatches.length,
      deliveredDispatchCount: dispatches.filter((dispatch) => dispatch.status === 'DELIVERED')
        .length,
      fieldCount: fields.length,
      fieldAcres: sumFieldAcres(fields),
      contractLabel: contractLabel(contracts),
    },
  };
}
