import { useProfileData } from '@/features/farmers/profile/api/use-profile-data';
import { useFamilyProfile } from '@/features/farmers/profile/api/use-profile-farmers';
import { FamilyMembers } from '@/features/farmers/profile/components/family-members';
import { FamilyProfileHeader } from '@/features/farmers/profile/components/family-profile-header';
import { ProfileLayout } from '@/features/farmers/profile/components/profile-layout';
import {
  ProfileNotFound,
  ProfileSkeleton,
} from '@/features/farmers/profile/components/profile-states';
import type { Farmer } from '@/features/master/farmers/types';

function FamilyMembersSection({ members }: { members: Farmer[] }) {
  const { contracts } = useProfileData(members.map((member) => member.id));
  return <FamilyMembers members={members} contracts={contracts} />;
}

export function FamilyProfilePage({ id }: { id: string }) {
  const { family, isPending, isError, error, refetch } = useFamilyProfile(id);

  if (isPending) return <ProfileSkeleton />;
  if (isError || !family) {
    return (
      <ProfileNotFound
        subject="family"
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
      />
    );
  }

  const farmerIds = family.members.map((member) => member.id);

  return (
    <ProfileLayout
      kind="family"
      id={family.id}
      farmerIds={farmerIds}
      header={<FamilyProfileHeader family={family} />}
      beforeTabs={<FamilyMembersSection members={family.members} />}
    />
  );
}
