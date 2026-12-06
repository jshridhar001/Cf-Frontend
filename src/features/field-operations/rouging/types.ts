export type RougingNamedRef = {
  id: string;
  name: string;
};

export type RougingFarmer = {
  id: string;
  name: string;
  station: RougingNamedRef;
  family: RougingNamedRef | null;
};

export type RougingField = {
  id: string;
  name: string;
  acres: string;
  farmer: RougingFarmer;
  assignedOfficer: RougingNamedRef;
};

export type RougingCreator = {
  id: string;
  name: string;
  email: string;
};

export type Rouging = {
  id: string;
  startDate: string;
  endDate: string;
  virusInfectedPlantsRemoved: string | null;
  offVarietyTypeRemoval: string | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  field: RougingField;
  createdBy: RougingCreator;
};

export type RougingsResponse = {
  success: true;
  data: Rouging[];
};
