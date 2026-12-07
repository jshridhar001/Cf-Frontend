import type {
  SeedContractCreator,
  SeedContractFarmer,
  SeedContractNamedRef,
  SeedContractStatus,
} from '@/features/seed-contract/types';

export type SeedRequisitionStatus = SeedContractStatus;

export type SeedRequisitionContract = {
  id: string;
  status: SeedRequisitionStatus;
  requestedBags: number | null;
  requestedAcres: string | null;
  fulfilledBags: number;
  fulfilledAcres: string;
  requisitionDate: string | null;
  contractDate: string;
  engContractUrl: string | null;
  hindiContractUrl: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  farmer: SeedContractFarmer;
  variety: SeedContractNamedRef;
  expectedSize: SeedContractNamedRef | null;
  createdBy: SeedContractCreator;
};

export type SeedRequisition = {
  id: string;
  deliveryDate: string;
  acres: string | null;
  bags: number | null;
  status: SeedRequisitionStatus;
  approvedById: string | null;
  rejectedById: string | null;
  rejectionRemarks: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  createdAt: string;
  createdBy: SeedContractCreator | null;
  contract: SeedRequisitionContract;
};

export type SeedRequisitionsResponse = {
  success: boolean;
  data: SeedRequisition[];
};

export type SeedRequisitionResponse = {
  success: boolean;
  data: SeedRequisition;
};

export type SeedRequisitionMessageResponse = {
  success: boolean;
  message: string;
};

export type CreateSeedRequisitionBody = {
  contractId: string;
  deliveryDate: string;
  bags?: number;
  acres?: number;
};

export type UpdateSeedRequisitionBody = {
  deliveryDate: string;
  bags?: number;
  acres?: number;
};

export type DecideSeedRequisitionBody =
  | { decision: 'APPROVED'; deliveryDate?: string }
  | { decision: 'REJECTED'; rejectionRemarks: string };

export function toDeliveryDateParam(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00.000Z`;
  }
  return value;
}

export function toDateInputValue(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

export function parseRequestedAcres(value: string) {
  const acres = Number(value);
  if (!Number.isFinite(acres)) return Number.NaN;
  return Number(acres.toFixed(2));
}
