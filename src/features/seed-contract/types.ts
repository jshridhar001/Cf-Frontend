export const SEED_CONTRACT_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;

export type SeedContractStatus = (typeof SEED_CONTRACT_STATUSES)[number];

export type SeedContractNamedRef = {
  id: string;
  name: string;
};

export type SeedContractCreator = {
  id: string;
  name: string;
  email: string;
};

export type SeedContractFarmer = {
  id: string;
  name: string;
  station: SeedContractNamedRef;
  family: SeedContractNamedRef | null;
};

export type SeedContractRequisition = {
  id: string;
  contractId: string;
  deliveryDate: string;
  acres: string | null;
  bags: number | null;
  status: SeedContractStatus;
  approvedById: string | null;
  rejectedById: string | null;
  rejectionRemarks: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  createdAt: string;
  createdBy: SeedContractCreator | null;
};

export type SeedContract = {
  id: string;
  status: SeedContractStatus;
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
  requisitions: SeedContractRequisition[];
};

export type SeedContractsResponse = {
  success: boolean;
  data: SeedContract[];
};

export type SeedContractResponse = {
  success: boolean;
  data: SeedContract;
};

export type SeedContractMessageResponse = {
  success: boolean;
  message: string;
};

export type CreateSeedContractBody = {
  farmerId: string;
  varietyId: string;
  expectedSizeId?: string | null;
  contractDate: string;
  requestedBags?: number;
  requestedAcres?: number;
  requisitionDate?: string;
  remarks?: string;
  engContractUrl?: string | null;
  hindiContractUrl?: string | null;
};

export type UpdateSeedContractBody = CreateSeedContractBody;

export function parseRequestedAcres(value: string) {
  const acres = Number(value);
  if (!Number.isFinite(acres)) return Number.NaN;
  return Number(acres.toFixed(2));
}

export function toDateInputValue(value: string | null | undefined) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

export function toContractDateParam(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00.000Z`;
  }
  return value;
}
