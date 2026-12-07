import type { SeedContractCreator, SeedContractStatus } from '@/features/seed-contract/types';

export const SEED_DISPATCH_STATUSES = ['IN_TRANSIT', 'DELIVERED', 'NULL'] as const;

export type SeedDispatchStatus = (typeof SEED_DISPATCH_STATUSES)[number];

export const SEED_DISPATCH_STOP_STATUSES = ['PENDING', 'RECEIVED'] as const;

export type SeedDispatchStopStatus = (typeof SEED_DISPATCH_STOP_STATUSES)[number];

export type SeedDispatchNamedRef = {
  id: string;
  name: string;
};

export type SeedDispatchFarmer = {
  id: string;
  name: string;
  station: SeedDispatchNamedRef;
  family: SeedDispatchNamedRef | null;
};

export type SeedDispatchContract = {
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
  farmer: SeedDispatchFarmer;
  variety: SeedDispatchNamedRef;
  expectedSize: SeedDispatchNamedRef | null;
  createdBy: SeedContractCreator;
};

export type SeedDispatchRequisition = {
  id: string;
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
  createdBy: SeedDispatchCreator | null;
};

export type SeedDispatchSizeLine = {
  id: string;
  bagQuantity: number;
  facility: SeedDispatchNamedRef;
  size: SeedDispatchNamedRef;
  generation: SeedDispatchNamedRef;
};

export type SeedDispatchStop = {
  id: string;
  status: SeedDispatchStopStatus;
  otpSentAt: string | null;
  otpVerifiedAt: string | null;
  receivedAt: string | null;
  receivedById: string | null;
  contract: SeedDispatchContract;
  requisition: SeedDispatchRequisition | null;
  sizeLines: SeedDispatchSizeLine[];
};

export type SeedDispatchCreator = {
  id: string;
  name: string;
  email: string;
};

export type SeedDispatch = {
  id: string;
  toLocation: string;
  status: SeedDispatchStatus;
  dispatchDate: string | null;
  truckNumber: string;
  driverMobile: string | null;
  manualGatePassNumber: string | null;
  weightSlipNumber: string | null;
  grossWeight: string | null;
  tareWeight: string | null;
  netWeight: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: SeedDispatchCreator | null;
  dispatchRequisitions: SeedDispatchStop[];
};

export type SeedDispatchesResponse = {
  success: boolean;
  data: SeedDispatch[];
};
