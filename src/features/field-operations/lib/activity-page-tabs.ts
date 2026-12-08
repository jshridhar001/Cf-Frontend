export type ActivityTab = {
  label: string;
  value: string;
  to: string;
};

export function visibleActivityTabsForRole<T extends { value: string }>(
  tabs: readonly T[],
  isFieldOfficer: boolean,
): T[] {
  if (!isFieldOfficer) return [...tabs];
  return tabs.filter((tab) => tab.value === 'data-entries');
}
