import { describe, expect, it } from 'vitest';
import {
  defaultFarmerProfileTab,
  farmerProfileTabsForRole,
} from '@/features/farmer-profile/lib/farmer-profile-tabs';

describe('farmerProfileTabsForRole', () => {
  it('limits field officers to dispatch and fields', () => {
    expect(farmerProfileTabsForRole(true)).toEqual(['dispatch', 'fields']);
  });

  it('returns all tabs for head office', () => {
    expect(farmerProfileTabsForRole(false)).toEqual([
      'contracts',
      'requisitions',
      'dispatch',
      'fields',
    ]);
  });
});

describe('defaultFarmerProfileTab', () => {
  it('defaults FO to fields and others to contracts', () => {
    expect(defaultFarmerProfileTab(true)).toBe('fields');
    expect(defaultFarmerProfileTab(false)).toBe('contracts');
  });
});
