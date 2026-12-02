export const SEED_CONTRACT_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;

export type SeedContractStatus = (typeof SEED_CONTRACT_STATUSES)[number];

export type SeedContractNamedRef = {
  id: string;
  name: string;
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
  createdById: string;
  createdAt: string;
  updatedAt: string;
  farmer: SeedContractFarmer;
  variety: SeedContractNamedRef;
  expectedSize: SeedContractNamedRef | null;
  requisitions: SeedContractRequisition[];
};

export type SeedContractsResponse = {
  success: boolean;
  data: SeedContract[];
};
