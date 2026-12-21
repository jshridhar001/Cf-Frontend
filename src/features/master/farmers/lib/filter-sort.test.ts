import { describe, expect, it } from 'vitest';
import {
  buildFamilySearchIndex,
  filterAndSortFarmers,
  withFamilySearchText,
} from '@/features/master/farmers/lib/filter-sort';
import type { Farmer } from '@/features/master/farmers/types';

function farmer(id: string, name: string, accountNumber: string, familyId: string | null): Farmer {
  return {
    id,
    name,
    accountNumber,
    mobileNumber: '',
    aadharNumber: null,
    panNumber: null,
    accountType: familyId ? 'FAMILY_MEMBER' : 'INDIVIDUAL',
    status: 'ACTIVE',
    areaId: 'area',
    familyId,
    family: familyId
      ? { id: familyId, name: 'Rakesh Kumar', accountNumber: 'F1', areaId: 'a' }
      : null,
    seedContracts: [],
    bankName: '',
    ifscCode: '',
    bankAccountNumber: '',
  };
}

describe('filterAndSortFarmers family search', () => {
  const all = [
    farmer('1', 'Rakesh Kumar', '1', 'fam'),
    farmer('2', 'Suresh Kumar', '2', 'fam'),
    farmer('3', 'Mohan Lal', '3', null),
  ];
  const rows = withFamilySearchText(all, buildFamilySearchIndex(all));

  it('matches every family member when searching a member name', () => {
    const ids = filterAndSortFarmers(rows, 'suresh', 'account-asc').map((row) => row.id);
    expect(ids).toEqual(['1', '2']);
  });

  it('matches by family name', () => {
    const ids = filterAndSortFarmers(rows, 'rakesh', 'account-asc').map((row) => row.id);
    expect(ids).toEqual(['1', '2']);
  });

  it('keeps solo farmers matching only their own name', () => {
    expect(filterAndSortFarmers(rows, 'mohan', 'account-asc').map((row) => row.id)).toEqual(['3']);
    expect(filterAndSortFarmers(rows, 'kumar', 'account-asc').map((row) => row.id)).toEqual([
      '1',
      '2',
    ]);
  });
});
