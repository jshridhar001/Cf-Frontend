export type DehaulmingNamedRef = {
  id: string;
  name: string;
};

export type DehaulmingFarmer = {
  id: string;
  name: string;
  station: DehaulmingNamedRef;
  family: DehaulmingNamedRef | null;
};

export type DehaulmingField = {
  id: string;
  name: string;
  acres: string;
  farmer: DehaulmingFarmer;
  assignedOfficer: DehaulmingNamedRef;
};

export type DehaulmingCreator = {
  id: string;
  name: string;
  email: string;
};

export type Dehaulming = {
  id: string;
  startDate: string;
  endDate: string;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  field: DehaulmingField;
  createdBy: DehaulmingCreator;
};

export type DehaulmingsResponse = {
  success: true;
  data: Dehaulming[];
};
