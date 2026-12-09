import type { SeedContractStatus } from '@/features/seed-contract/types';

export type FieldMasterNamedRef = {
  id: string;
  name: string;
};

export type FieldMasterCreator = {
  id: string;
  name: string;
  email: string;
};

export type FieldMasterPlace = {
  id: string;
  name: string;
};

export type FieldMasterFarmer = {
  id: string;
  name: string;
  accountNumber: string;
  village: FieldMasterPlace | null;
  district: FieldMasterPlace | null;
};

export type FieldMasterOfficer = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type FieldMasterContract = {
  id: string;
  status: SeedContractStatus;
};

export type FieldMasterPlantation = {
  id: string;
  bagCount: number;
  acresPlanted: string;
  startDate: string;
  endDate: string | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  variety: FieldMasterNamedRef;
  size: FieldMasterNamedRef;
  contract: FieldMasterContract | null;
  createdBy: FieldMasterCreator;
};

export type FieldMasterIrrigation = {
  id: string;
  cycleNumber: number;
  startDate: string;
  endDate: string;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
};

export type FieldMasterDehaulming = {
  id: string;
  startDate: string;
  endDate: string | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
};

export type FieldMasterRouging = {
  id: string;
  startDate: string;
  endDate: string | null;
  virusInfectedPlantsRemoved: string | null;
  offVarietyTypeRemoval: string | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
};

export type FieldMasterTuberRecord = {
  id: string;
  quantity: number;
  weightKg: string;
  tuberSize: FieldMasterNamedRef;
};

export type FieldMasterStripTest = {
  id: string;
  type: string;
  startDate: string;
  endDate: string | null;
  stripLength: string;
  stripWidth: string;
  numberOfPlants: number;
  stemsPerPlant: number | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
  tuberRecords: FieldMasterTuberRecord[];
};

export type FieldMasterStripTestGroup = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
  stripTests: FieldMasterStripTest[];
};

export type FieldMasterVisit = {
  id: string;
  startDate: string;
  endDate: string | null;
  observations: string | null;
  mediaUrls: string[] | null;
  createdAt: string;
  updatedAt: string;
  createdBy: FieldMasterCreator;
};

export type FieldMaster = {
  id: string;
  name: string;
  geoLocation: string | null;
  acres: string;
  createdAt: string;
  updatedAt: string;
  farmer: FieldMasterFarmer;
  assignedOfficer: FieldMasterOfficer;
  plantations: FieldMasterPlantation[];
  irrigations: FieldMasterIrrigation[];
  dehaulmings: FieldMasterDehaulming[];
  rougings: FieldMasterRouging[];
  stripTestGroups: FieldMasterStripTestGroup[];
  fieldVisits: FieldMasterVisit[];
};

export type FieldMasterResponse = {
  success: true;
  data: FieldMaster[];
};
