import { describe, expect, it } from 'vitest';
import {
  acresFilledFromBoundary,
  buildCreateFieldRequest,
} from '@/features/farmers/farmer-profile/seed-and-fields-tab/lib/create-field-request';
import { normalizeGeoLocationForStorage } from '@/features/farmers/farmer-profile/seed-and-fields-tab/lib/normalize-geo-location';

const SAMPLE_PAIRS = `[31.27493, 75.576341]
[31.274036, 75.576392]
[31.273997, 75.576045]
[31.273978, 75.575211]
[31.274024, 75.573726]
[31.274955, 75.573672]
[31.274942, 75.574556]
[31.274922, 75.575145]
[31.274935, 75.575251]`;

const boundary = normalizeGeoLocationForStorage(SAMPLE_PAIRS);

describe('buildCreateFieldRequest', () => {
  it('registers a field from typed acres without a plot boundary', () => {
    expect(
      buildCreateFieldRequest({
        farmerId: 'farmer-1',
        currentUserId: 'officer-1',
        name: ' North plot ',
        acres: ' 2.50 ',
        geoLocation: '   ',
      }),
    ).toEqual({
      farmerId: 'farmer-1',
      name: 'North plot',
      acres: '2.50',
      assignedOfficerId: 'officer-1',
    });
  });

  it('includes the stored boundary when a KML plot was uploaded', () => {
    const request = buildCreateFieldRequest({
      farmerId: 'farmer-1',
      currentUserId: 'officer-1',
      name: 'North plot',
      acres: '2.5',
      geoLocation: boundary,
    });

    expect(request.acres).toBe('2.5');
    expect(request.geoLocation).toBe(boundary);
  });
});

describe('acresFilledFromBoundary', () => {
  it('fills acres from the boundary only when the acres input is empty', () => {
    expect(acresFilledFromBoundary('', boundary)).toMatch(/^\d+(\.\d{1,2})?$/);
    expect(acresFilledFromBoundary('1.25', boundary)).toBeNull();
    expect(acresFilledFromBoundary('', '')).toBeNull();
  });
});
