import type { SeedContractStatus } from '@/features/seed-contract/types';
import type { SeedDispatchStatus, SeedDispatchStopStatus } from '@/features/seed-dispatch/types';

export type ProfileAccountType = 'INDIVIDUAL' | 'FAMILY_PRIMARY' | 'FAMILY_MEMBER';

export type ProfileFarmerStatus = 'ACTIVE' | 'INACTIVE';

/** An address master row, e.g. station, village, state. */
export type ProfilePlace = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type ProfileFamily = {
  id: string;
  name: string;
  accountNumber: string;
  stationId?: string | null;
};

export type ProfileNamedRef = {
  id: string;
  name: string;
};

export type ProfileSizeRef = ProfileNamedRef & {
  seedBagsPerAcre?: number;
};

export type ProfileSeedContract = {
  id: string;
  farmerId: string;
  varietyId: string;
  expectedSizeId: string | null;
  status: SeedContractStatus;
  requestedBags: number | null;
  requestedAcres: string | null;
  fulfilledBags: number;
  fulfilledAcres: string;
  requisitionDate: string | null;
  contractDate: string;
  engContractUrl: string | null;
  hindiContractUrl: string | null;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  variety: ProfileNamedRef;
  expectedSize: ProfileSizeRef | null;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
};

export type ProfileRequisition = {
  id: string;
  contractId: string;
  deliveryDate: string;
  acres: string | null;
  bags: number | null;
  status: SeedContractStatus;
  approvedById: string | null;
  rejectedById: string | null;
  rejectionRemarks: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  createdAt: string;
};

export type ProfileDispatchSizeLine = {
  id: string;
  bagQuantity: number;
  facility: ProfileNamedRef;
  size: ProfileSizeRef;
  generation: ProfileNamedRef;
};

export type ProfileDispatchStop = {
  id: string;
  dispatchId: string;
  contractId: string;
  requisitionId: string | null;
  status: SeedDispatchStopStatus;
  otpSentAt: string | null;
  otpVerifiedAt: string | null;
  receivedAt: string | null;
  receivedById: string | null;
  requisition: {
    id: string;
    deliveryDate: string;
    status: SeedContractStatus;
    bags: number | null;
    acres: string | null;
  } | null;
  sizeLines: ProfileDispatchSizeLine[];
};

export type ProfileDispatch = {
  id: string;
  toLocation: string;
  status: SeedDispatchStatus;
  dispatchDate: string | null;
  truckNumber: string;
  driverMobile: string | null;
  manualGatePassNumber: string | null;
  weightSlipNumber: string | null;
  grossWeight: string | null;
  tareWeight: string | null;
  netWeight: string | null;
  remarks: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
  /** Only this farmer's stops when a truck is shared with other farmers. */
  stops: ProfileDispatchStop[];
};

export type ProfileField = {
  id: string;
  farmerId: string;
  name: string;
  geoLocation: string | null;
  acres: string;
  assignedOfficerId: string;
  createdAt: string;
  updatedAt: string;
  assignedOfficer: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
};

export type ApiFarmerProfile = {
  id: string;
  name: string;
  accountNumber: string;
  mobileNumber: string;
  aadharNumber: string | null;
  panNumber: string | null;
  bankName: string;
  bankAccountNumber: string;
  ifscCode: string;
  accountType: ProfileAccountType;
  status: ProfileFarmerStatus;
  stationId: string | null;
  villageId: string | null;
  postOfficeId: string | null;
  policeStationId: string | null;
  districtId: string | null;
  stateId: string | null;
  pincodeId: string | null;
  familyId: string | null;
  createdAt: string;
  updatedAt: string;
  family: ProfileFamily | null;
  state: ProfilePlace | null;
  district: ProfilePlace | null;
  station: ProfilePlace | null;
  policeStation: ProfilePlace | null;
  pincode: ProfilePlace | null;
  postOffice: ProfilePlace | null;
  village: ProfilePlace | null;
  seedContracts: ProfileSeedContract[];
  requisitions: ProfileRequisition[];
  dispatches: ProfileDispatch[];
  fields: ProfileField[];
};

export type FarmerProfileResponse = {
  success: true;
  data: ApiFarmerProfile;
};
