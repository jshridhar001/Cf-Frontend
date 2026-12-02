import { getFieldSurveyFromInput } from '@/features/farmers/farmer-profile/seed-and-fields-tab/lib/field-survey';
import { acresFromSquareMeters } from '@/features/farmers/farmer-profile/seed-and-fields-tab/lib/geo-metrics';
import { normalizeGeoLocationForStorage } from '@/features/farmers/farmer-profile/seed-and-fields-tab/lib/normalize-geo-location';
import type { CreateFieldInput } from '@/features/farmers/farmer-profile/seed-and-fields-tab/types';

export function acresFilledFromBoundary(currentAcres: string, geoLocation: string) {
  if (currentAcres.trim()) return null;
  const survey = geoLocation.trim() ? getFieldSurveyFromInput(geoLocation) : null;
  if (!survey || survey.areaSquareMeters <= 0) return null;
  return acresFromSquareMeters(survey.areaSquareMeters);
}

export function buildCreateFieldRequest(input: {
  farmerId: string;
  currentUserId: string;
  name: string;
  acres: string;
  geoLocation: string;
}): CreateFieldInput {
  const geoTrimmed = input.geoLocation.trim();
  return {
    farmerId: input.farmerId,
    name: input.name.trim(),
    acres: input.acres.trim(),
    assignedOfficerId: input.currentUserId,
    ...(geoTrimmed ? { geoLocation: normalizeGeoLocationForStorage(geoTrimmed) } : {}),
  };
}
