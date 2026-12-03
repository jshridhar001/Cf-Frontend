import type { FacilityUsedIn } from '@/features/master/types';

export const COLD_STORAGE_GATE_PASS_STATUSES = ['ACTIVE'] as const;

export type ColdStorageGatePassStatus = (typeof COLD_STORAGE_GATE_PASS_STATUSES)[number] | null;

export type ColdStorageGatePassFacility = {
  id: string;
  name: string;
  usedIn: FacilityUsedIn;
  totalBagsDispatched: number;
  createdAt: string;
  updatedAt: string;
};

export type ColdStorageGatePassVariety = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type ColdStorageGatePassGeneration = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type ColdStorageGatePassSize = {
  id: string;
  name: string;
  varietyId: string;
  seedBagsPerAcre: number;
  createdAt: string;
  updatedAt: string;
};

export type ColdStorageGatePass = {
  id: string;
  facilityId: string;
  gatePassDate: string;
  varietyId: string;
  generationId: string;
  sizeId: string;
  quantity: number;
  status: ColdStorageGatePassStatus;
  createdAt: string;
  updatedAt: string;
  facility: ColdStorageGatePassFacility;
  variety: ColdStorageGatePassVariety;
  generation: ColdStorageGatePassGeneration;
  size: ColdStorageGatePassSize;
};

export type ColdStorageGatePassesResponse = {
  success: boolean;
  data: ColdStorageGatePass[];
};
