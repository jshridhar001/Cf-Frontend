export type IrrigationNamedRef = {
  id: string;
  name: string;
};

export type IrrigationFarmer = {
  id: string;
  name: string;
  station: IrrigationNamedRef;
  family: IrrigationNamedRef | null;
};

export type IrrigationField = {
  id: string;
  name: string;
  acres: string;
  farmer: IrrigationFarmer;
  assignedOfficer: IrrigationNamedRef;
};

export type IrrigationCreator = {
  id: string;
  name: string;
  email: string;
};

export type Irrigation = {
  id: string;
  cycleNumber: number;
  startDate: string;
  endDate: string;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  field: IrrigationField;
  createdBy: IrrigationCreator;
};

export type IrrigationsResponse = {
  success: true;
  data: Irrigation[];
};
