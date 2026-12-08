export const FARMER_PROFILE_TAB_VALUES = [
  'contracts',
  'requisitions',
  'dispatch',
  'fields',
] as const;

export type FarmerProfileTabValue = (typeof FARMER_PROFILE_TAB_VALUES)[number];

const FIELD_OFFICER_TAB_VALUES = new Set<FarmerProfileTabValue>(['dispatch', 'fields']);

export function farmerProfileTabsForRole(isFieldOfficer: boolean): FarmerProfileTabValue[] {
  if (!isFieldOfficer) return [...FARMER_PROFILE_TAB_VALUES];
  return FARMER_PROFILE_TAB_VALUES.filter((value) => FIELD_OFFICER_TAB_VALUES.has(value));
}

export function defaultFarmerProfileTab(isFieldOfficer: boolean): FarmerProfileTabValue {
  return isFieldOfficer ? 'fields' : 'contracts';
}
