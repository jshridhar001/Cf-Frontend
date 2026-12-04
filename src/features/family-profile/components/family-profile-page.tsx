import { useQueries } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, UsersRound } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { useFamilyProfile } from '@/features/family-profile/api/use-family-profile';
import { FamilyDetailsCard } from '@/features/family-profile/components/family-details-card';
import { FamilyMembers } from '@/features/family-profile/components/family-members';
import { toFamilyView } from '@/features/family-profile/lib/to-family-view';
import { FarmerProfileTabs } from '@/features/farmer-profile/components/farmer-profile-tabs';
import { pivotFarmerStock } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';
import { farmerStockQueryOptions } from '@/legacy/features/transfer-stock/create/api/use-farmer-stock';
import { getApiErrorMessage, getHttpStatusFromError } from '@/lib/api-client';

function BackToFarmers() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
      asChild
    >
      <Link to="/farmers">
        <ArrowLeft className="size-4" />
        Back to farmers
      </Link>
    </Button>
  );
}

function FamilyProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:gap-6" aria-busy="true">
      <Skeleton className="h-40 w-full rounded-xl md:h-64" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

function FamilyProfileNotFound() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UsersRound />
        </EmptyMedia>
        <EmptyTitle>Family not found</EmptyTitle>
        <EmptyDescription>
          This family may have been removed, or the link is incorrect.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function FamilyProfilePage({ familyId }: { familyId: string }) {
  const profileQuery = useFamilyProfile(familyId);

  const view = useMemo(
    () => (profileQuery.data ? toFamilyView(profileQuery.data) : null),
    [profileQuery.data],
  );

  const memberIds = useMemo(
    () => profileQuery.data?.members.map((member) => member.id) ?? [],
    [profileQuery.data],
  );
  const stockRows = useQueries({
    queries: memberIds.map((memberId) => farmerStockQueryOptions(memberId)),
    combine: (results) => results.flatMap((result) => result.data ?? []),
  });
  const stock = useMemo(() => pivotFarmerStock(stockRows), [stockRows]);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <BackToFarmers />

      {profileQuery.isPending ? <FamilyProfileSkeleton /> : null}

      {profileQuery.isError ? (
        getHttpStatusFromError(profileQuery.error) === 404 ? (
          <FamilyProfileNotFound />
        ) : (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(profileQuery.error, "Couldn't load this family.")}
          </p>
        )
      ) : null}

      {view ? (
        <>
          <FamilyDetailsCard family={view.family} stats={view.stats} />
          <FamilyMembers members={view.members} />
          <FarmerProfileTabs
            contracts={view.contracts}
            dispatches={view.dispatches}
            stock={stock}
            fields={view.fields}
            parcelsLabel="this family"
          />
        </>
      ) : null}
    </div>
  );
}
