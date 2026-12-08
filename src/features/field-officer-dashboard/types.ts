export type CountOnlyActivity = {
  count: number;
};

export type PlantationActivity = {
  count: number;
  acres: string;
};

export type FieldActivity = {
  plantation: PlantationActivity;
  irrigation: CountOnlyActivity;
  rouging: CountOnlyActivity;
  dehaulming: CountOnlyActivity;
  stripTest: CountOnlyActivity;
  fieldVisit: CountOnlyActivity;
};

export type OfficerField = {
  id: string;
  name: string;
  acres: string;
  geoLocation: string | null;
  activity: FieldActivity;
};

export type OfficerFarmer = {
  id: string;
  name: string;
  accountNumber: string;
  accountType: 'INDIVIDUAL' | 'FAMILY_PRIMARY' | 'FAMILY_MEMBER';
  station: { id: string; name: string } | null;
  family: { id: string; name: string } | null;
  fields: OfficerField[];
};

export type OfficerFarmersResponse = {
  success: true;
  data: OfficerFarmer[];
};

export type FieldSummary = {
  fieldCount: number;
  fieldAcres: string;
  plantation: PlantationActivity;
  irrigation: CountOnlyActivity;
  rouging: CountOnlyActivity;
  dehaulming: CountOnlyActivity;
  stripTestPre: CountOnlyActivity;
  stripTestPost: CountOnlyActivity;
  fieldVisit: CountOnlyActivity;
};

export type FieldSummaryResponse = {
  success: true;
  data: FieldSummary;
};
