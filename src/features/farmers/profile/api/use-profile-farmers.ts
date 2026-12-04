import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { farmerFamiliesQueryOptions } from '@/features/master/farmers/api/use-farmer-families';
import { useFarmers } from '@/features/master/farmers/api/use-farmers';
import type { Farmer, FarmerFamily, FarmerPlace } from '@/features/master/farmers/types';

export type FamilyProfile = {
  id: string;
  name: string;
  accountNumber: string;
  station: FarmerPlace | null;
  members: Farmer[];
};

export function useFarmerProfile(id: string) {
  const query = useFarmers();
  const farmer = useMemo(
    () => query.data?.find((candidate) => candidate.id === id) ?? null,
    [query.data, id],
  );
  return {
    farmer,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

function sortMembers(members: Farmer[]) {
  const rank = (farmer: Farmer) => (farmer.accountType === 'FAMILY_PRIMARY' ? 0 : 1);
  return [...members].sort(
    (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, undefined, { numeric: true }),
  );
}

export function useFamilyProfile(id: string) {
  const farmersQuery = useFarmers();
  const members = useMemo(
    () => sortMembers((farmersQuery.data ?? []).filter((farmer) => farmer.familyId === id)),
    [farmersQuery.data, id],
  );
  const needsFamilyRecord = farmersQuery.isSuccess && members.length === 0;
  const familiesQuery = useQuery({
    ...farmerFamiliesQueryOptions(),
    enabled: needsFamilyRecord,
  });

  const family = useMemo<FamilyProfile | null>(() => {
    const fromMember: FarmerFamily | null = members.find((member) => member.family)?.family ?? null;
    const record = fromMember ?? familiesQuery.data?.find((candidate) => candidate.id === id);
    if (!record && members.length === 0) return null;
    const name =
      record?.name?.trim() || members.find((member) => member.familyName)?.familyName || 'Family';
    const accountNumber =
      record?.accountNumber?.trim() ||
      members.find((member) => member.familyAccountNumber)?.familyAccountNumber ||
      '';
    return {
      id,
      name,
      accountNumber,
      station: members.find((member) => member.station)?.station ?? null,
      members,
    };
  }, [familiesQuery.data, id, members]);

  return {
    family,
    isPending: farmersQuery.isPending || (needsFamilyRecord && familiesQuery.isPending),
    isError: farmersQuery.isError,
    error: farmersQuery.error,
    refetch: farmersQuery.refetch,
  };
}

/** Farmer ids covered by a profile: one for a farmer, every member for a family. */
export function useProfileFarmerIds(kind: 'farmer' | 'family', id: string) {
  const { family, isPending } = useFamilyProfile(kind === 'family' ? id : '');
  const farmerIds = useMemo(() => {
    if (kind === 'farmer') return [id];
    return family?.members.map((member) => member.id) ?? [];
  }, [family, id, kind]);
  return { farmerIds, isPending: kind === 'family' && isPending };
}
