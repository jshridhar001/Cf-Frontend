import type { Farmer } from '@/features/master/farmers/types';

export const FARMER_SORT_OPTIONS = [
  { value: 'account-asc', label: 'Account # (Low to High)' },
  { value: 'account-desc', label: 'Account # (High to Low)' },
  { value: 'name-asc', label: 'Name (A to Z)' },
  { value: 'name-desc', label: 'Name (Z to A)' },
] as const;

export type FarmerSortValue = (typeof FARMER_SORT_OPTIONS)[number]['value'];

export function isFarmerSortValue(value: string): value is FarmerSortValue {
  return FARMER_SORT_OPTIONS.some((option) => option.value === value);
}

export function farmerHasSeedContracts(farmer: Farmer): boolean {
  return farmer.seedContracts.length > 0;
}

function accountSortValue(accountNumber: string) {
  const match = accountNumber.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function familyGroupKey(farmer: Pick<Farmer, 'id' | 'familyId'>) {
  return farmer.familyId ?? `farmer:${farmer.id}`;
}

/** Lower-cased family name plus every member name, keyed by family (or by farmer when solo). */
export function buildFamilySearchIndex(farmers: Farmer[]): Map<string, string> {
  const names = new Map<string, Set<string>>();
  for (const farmer of farmers) {
    const key = familyGroupKey(farmer);
    const group = names.get(key) ?? new Set<string>();
    group.add(farmer.name);
    if (farmer.family?.name) group.add(farmer.family.name);
    if (farmer.familyName) group.add(farmer.familyName);
    names.set(key, group);
  }
  return new Map([...names].map(([key, group]) => [key, [...group].join('\n').toLowerCase()]));
}

export function withFamilySearchText(farmers: Farmer[], index: Map<string, string>): Farmer[] {
  return farmers.map((farmer) => ({
    ...farmer,
    familySearchText: index.get(familyGroupKey(farmer)) ?? farmer.name.toLowerCase(),
  }));
}

/** `query` must already be trimmed and lower-cased. */
export function farmerMatchesSearch(farmer: Farmer, query: string): boolean {
  if (!query) return true;
  if (farmer.name.toLowerCase().includes(query)) return true;
  return farmer.familySearchText?.includes(query) ?? false;
}

export function filterAndSortFarmers(
  farmers: Farmer[],
  search: string,
  sort: FarmerSortValue,
): Farmer[] {
  const query = search.trim().toLowerCase();
  const filtered = query ? farmers.filter((farmer) => farmerMatchesSearch(farmer, query)) : farmers;

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case 'account-desc':
        return accountSortValue(b.accountNumber) - accountSortValue(a.accountNumber);
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'name-desc':
        return b.name.localeCompare(a.name);
      default:
        return accountSortValue(a.accountNumber) - accountSortValue(b.accountNumber);
    }
  });
}
