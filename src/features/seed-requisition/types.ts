import type {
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
  createdById: string;
  createdAt: string;
  updatedAt: string;
  farmer: SeedContractFarmer;
  variety: SeedContractNamedRef;
  expectedSize: SeedContractNamedRef | null;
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
  contract: SeedRequisitionContract;
};

export type SeedRequisitionsResponse = {
  success: boolean;
  data: SeedRequisition[];
};
