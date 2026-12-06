export const STRIP_TEST_TYPES = ['PRE_DEHAULMING', 'POST_DEHAULMING'] as const;

export type StripTestType = (typeof STRIP_TEST_TYPES)[number];

export type StripTestNamedRef = {
  id: string;
  name: string;
};

export type StripTestFarmer = {
  id: string;
  name: string;
  station: StripTestNamedRef;
  family: StripTestNamedRef | null;
};

export type StripTestField = {
  id: string;
  name: string;
  acres: string;
  farmer: StripTestFarmer;
  assignedOfficer: StripTestNamedRef;
};

export type StripTestCreator = {
  id: string;
  name: string;
  email: string;
};

export type StripTestTuberRecord = {
  id: string;
  quantity: number;
  weightKg: string;
  tuberSize: StripTestNamedRef;
};

export type StripTest = {
  id: string;
  type: StripTestType;
  startDate: string;
  endDate: string;
  stripLength: string;
  stripWidth: string;
  numberOfPlants: number;
  stemsPerPlant: number | null;
  mediaUrls: string[] | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: StripTestCreator;
  tuberRecords: StripTestTuberRecord[];
};

export type StripTestGroup = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  field: StripTestField;
  createdBy: StripTestCreator;
  stripTests: StripTest[];
};

export type StripTestGroupsResponse = {
  success: true;
  data: StripTestGroup[];
};

export type StripTestTableRow = {
  id: string;
  group: StripTestGroup;
  strip: StripTest;
};
