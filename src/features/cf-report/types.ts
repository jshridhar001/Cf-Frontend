export type CfNamedRef = {
  id: string;
  name: string;
};

export type CfFarmer = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string;
  status: string;
  accountType: string;
  station: CfNamedRef;
  village: string | null;
  district: string | null;
  family: CfNamedRef | null;
};

export type CfDispatchedSize = {
  sizeId: string;
  sizeName: string;
  seedBagsPerAcre: number | null;
  bags: number;
  acres: string | null;
};

export type CfContract = {
  contractId: string;
  contractDate: string;
  requisitionDate: string | null;
  variety: CfNamedRef;
  expectedSize: { id: string; name: string; seedBagsPerAcre: number | null } | null;
  status: string;
  quantityUnit: string;
  requestedBags: number | null;
  requestedAcres: string | null;
  fulfilledBags: number;
  fulfilledAcres: string;
  dispatchedBags: number | null;
  dispatchedAcres: string | null;
  remainingBags: number | null;
  remainingAcres: string | null;
  remainingToRequestBags: number | null;
  remainingToRequestAcres: string | null;
  dispatchedSizes: CfDispatchedSize[];
  remarks: string | null;
};

export type CfRequisition = {
  requisitionId: string;
  contractId: string;
  deliveryDate: string;
  bags: number | null;
  acres: string | null;
  status: string;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionRemarks: string | null;
};

export type CfDispatchSizeLine = {
  facility: string;
  size: string;
  generation: string;
  bags: number;
};

export type CfDispatch = {
  dispatchId: string;
  dispatchRequisitionId: string;
  contractId: string;
  requisitionId: string | null;
  dispatchDate: string | null;
  status: string;
  receiveStatus: string;
  receivedAt: string | null;
  truckNumber: string;
  toLocation: string;
  sizeLines: CfDispatchSizeLine[];
  totalBags: number;
};

export type CfSummary = {
  contracts: number;
  contractedBags: number | null;
  contractedAcres: string | null;
  requisitionedBags: number;
  requisitionedAcres: string;
  rejectedRequisitions: number;
  dispatchedBags: number;
  dispatchedAcres: string | null;
  remainingBags: number | null;
  remainingAcres: string | null;
  remainingToRequestBags: number | null;
  remainingToRequestAcres: string | null;
  totalFields: number;
  totalAcres: string;
  totalAcresPlanted: string;
};

export type CfScheduledTask = {
  taskId: string;
  activityType: string;
  status: string;
  dueDate: string;
  startDate: string;
  endDate: string;
  completedAt: string | null;
};

export type CfPlantation = {
  plantationId: string;
  contractId: string | null;
  variety: string;
  size: string;
  bagCount: number;
  acresPlanted: string;
  startDate: string;
  endDate: string | null;
  remarks: string | null;
  mediaUrls: string[];
  scheduledTasks: CfScheduledTask[];
};

export type CfIrrigation = {
  irrigationId: string;
  cycleNumber: number;
  startDate: string;
  endDate: string;
  remarks: string | null;
};

export type CfRouging = {
  rougingId: string;
  startDate: string;
  endDate: string;
  virusInfectedPlantsRemoved: string | null;
  offVarietyTypeRemoval: string | null;
  remarks: string | null;
};

export type CfDehaulming = {
  dehaulmingId: string;
  startDate: string;
  endDate: string;
  remarks: string | null;
};

export type CfStripTestTuber = {
  tuberSize: string;
  quantity: number;
  weightKg: string;
};

export type CfStripTest = {
  stripTestId: string;
  groupId: string;
  groupName: string;
  type: string;
  startDate: string;
  endDate: string;
  stripLength: string;
  stripWidth: string;
  numberOfPlants: number;
  stemsPerPlant: number | null;
  remarks: string | null;
  tubers: CfStripTestTuber[];
};

export type CfFieldVisit = {
  fieldVisitId: string;
  startDate: string;
  endDate: string;
  observations: string;
  mediaUrls: string[];
  createdBy: string | null;
};

export type CfField = {
  fieldId: string;
  name: string;
  acres: string;
  geoLocation: string | null;
  assignedOfficer: CfNamedRef;
  plantations: CfPlantation[];
  irrigations: CfIrrigation[];
  rougings: CfRouging[];
  dehaulmings: CfDehaulming[];
  stripTests: CfStripTest[];
  fieldVisits: CfFieldVisit[];
};

export type CfFarmerEntry = {
  farmer: CfFarmer;
  seedContracted: CfContract[];
  seedRequisitions: CfRequisition[];
  seedDispatched: CfDispatch[];
  summary: CfSummary;
  fields: CfField[];
};

export type CfReportTotals = {
  farmers: number;
  contracts: number;
  requisitions: number;
  dispatches: number;
  fields: number;
  plantations: number;
  fieldVisits: number;
};

export type CfMasterReport = {
  generatedAt: string;
  totals: CfReportTotals;
  farmers: CfFarmerEntry[];
};

export type CfMasterReportResponse = {
  success: boolean;
  data: CfMasterReport;
};
