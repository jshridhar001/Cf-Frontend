import { useFarmerProfile } from '@/features/farmers/profile/api/use-profile-farmers';
import { FarmerProfileHeader } from '@/features/farmers/profile/components/farmer-profile-header';
import { ProfileLayout } from '@/features/farmers/profile/components/profile-layout';
import {
  ProfileNotFound,
  ProfileSkeleton,
} from '@/features/farmers/profile/components/profile-states';

export function FarmerProfilePage({ id }: { id: string }) {
  const { farmer, isPending, isError, error, refetch } = useFarmerProfile(id);

  if (isPending) return <ProfileSkeleton />;
  if (isError || !farmer) {
    return (
      <ProfileNotFound
        subject="farmer"
        error={isError ? error : undefined}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <ProfileLayout
      kind="farmer"
      id={farmer.id}
      farmerIds={[farmer.id]}
      header={<FarmerProfileHeader farmer={farmer} />}
    />
  );
}
