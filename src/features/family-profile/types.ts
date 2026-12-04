import type { ApiFarmerProfile, ProfilePlace } from '@/features/farmer-profile/types';

export type ApiFamilyProfile = {
  id: string;
  name: string;
  accountNumber: string;
  stationId: string | null;
  createdAt: string;
  updatedAt: string;
  station: ProfilePlace | null;
  /** Full farmer profiles. The primary account is first. */
  members: ApiFarmerProfile[];
};

export type FamilyProfileResponse = {
  success: true;
  data: ApiFamilyProfile;
};
