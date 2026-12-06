export type FieldVisitNamedRef = {
  id: string;
  name: string;
};

export type FieldVisitFarmer = {
  id: string;
  name: string;
  station: FieldVisitNamedRef;
  family: FieldVisitNamedRef | null;
};

export type FieldVisitField = {
  id: string;
  name: string;
  acres: string;
  farmer: FieldVisitFarmer;
  assignedOfficer: FieldVisitNamedRef;
};

export type FieldVisitCreator = {
  id: string;
  name: string;
  email: string;
};

export type FieldVisit = {
  id: string;
  startDate: string;
  endDate: string;
  observations: string;
  mediaUrls: string[] | null;
  createdAt: string;
  updatedAt: string;
  field: FieldVisitField;
  createdBy: FieldVisitCreator;
};

export type FieldVisitsResponse = {
  success: true;
  data: FieldVisit[];
};
