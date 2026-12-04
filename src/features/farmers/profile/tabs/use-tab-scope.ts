import { useProfileData } from '@/features/farmers/profile/api/use-profile-data';
import { useProfileFarmerIds } from '@/features/farmers/profile/api/use-profile-farmers';
import type { ProfileKind } from '@/features/farmers/profile/types';

export type TabProps = { kind: ProfileKind; id: string };

/** Shared data + scope for every profile tab. A family aggregates all of its members. */
export function useTabScope({ kind, id }: TabProps) {
  const { farmerIds, isPending: scopePending } = useProfileFarmerIds(kind, id);
  const data = useProfileData(farmerIds);
  return {
    ...data,
    farmerIds,
    showFarmer: kind === 'family',
    isScopePending: scopePending,
  };
}
