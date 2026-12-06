import type { SeedContractStatus } from '@/features/seed-contract/types';

export type PlantationNamedRef = {
  id: string;
  name: string;
};

export type PlantationFarmer = {
  id: string;
  name: string;
  station: PlantationNamedRef;
  family: PlantationNamedRef | null;
};

export type PlantationField = {
  id: string;
  name: string;
  acres: string;
  farmer: PlantationFarmer;
  assignedOfficer: PlantationNamedRef;
};

export type PlantationContract = {
  id: string;
  status: SeedContractStatus;
};

export type PlantationCreator = {
  id: string;
  name: string;
  email: string;
};

export type Plantation = {
  id: string;
  bagCount: number;
  acresPlanted: string;
  startDate: string;
  endDate: string | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  field: PlantationField;
  variety: PlantationNamedRef;
  size: PlantationNamedRef;
  contract: PlantationContract | null;
  createdBy: PlantationCreator;
};

export type PlantationsResponse = {
  success: true;
  data: Plantation[];
};
