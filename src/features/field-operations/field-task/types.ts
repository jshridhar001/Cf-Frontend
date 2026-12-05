export type FieldTaskNamedRef = {
  id: string;
  name: string;
};

export type FieldTaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export type FieldTaskActivityType =
  | 'ROUGING'
  | 'STRIP_TEST_PRE_DEHAULMING'
  | 'DEHAULMING'
  | 'STRIP_TEST_POST_DEHAULMING'
  | 'HARVESTING_ADVISORY';

export type FieldTaskFarmer = {
  id: string;
  name: string;
  station: FieldTaskNamedRef;
  family: FieldTaskNamedRef | null;
};

export type FieldTaskField = {
  id: string;
  name: string;
  acres: string;
  farmerId: string;
  farmer: FieldTaskFarmer;
};

export type FieldTaskPlantation = {
  id: string;
  startDate: string;
  endDate: string | null;
};

export type FieldTaskOfficer = {
  id: string;
  name: string;
  email: string;
};

export type FieldTask = {
  id: string;
  fieldId: string;
  plantationId: string;
  assignedOfficerId: string | null;
  activityType: FieldTaskActivityType;
  status: FieldTaskStatus;
  dueDate: string;
  name: string;
  type: string;
  startDate: string;
  endDate: string;
  progress: number;
  dependencies: string | string[] | null;
  project: string | null;
  completedRougingId: string | null;
  completedDehaulmingId: string | null;
  completedStripTestId: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  field: FieldTaskField;
  plantation: FieldTaskPlantation | null;
  assignedOfficer: FieldTaskOfficer | null;
};

export type FieldTasksResponse = {
  success: true;
  data: FieldTask[];
};
