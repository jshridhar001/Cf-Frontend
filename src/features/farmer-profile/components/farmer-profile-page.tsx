import { Link } from '@tanstack/react-router';
import { ArrowLeft, UserX } from 'lucide-react';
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
import { useFarmerProfile } from '@/features/farmer-profile/api/use-farmer-profile';
import { FarmerDetailsCard } from '@/features/farmer-profile/components/farmer-details-card';
import { FarmerProfileTabs } from '@/features/farmer-profile/components/farmer-profile-tabs';
import { toFarmerProfileView } from '@/features/farmer-profile/lib/to-profile-view';
import { pivotFarmerStock } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';
import { useFarmerStock } from '@/legacy/features/transfer-stock/create/api/use-farmer-stock';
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

function FarmerProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:gap-6" aria-busy="true">
      <Skeleton className="h-40 w-full rounded-xl md:h-64" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

function FarmerProfileNotFound() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UserX />
        </EmptyMedia>
        <EmptyTitle>Farmer not found</EmptyTitle>
        <EmptyDescription>
          This farmer may have been removed, or the link is incorrect.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function FarmerProfilePage({ farmerId }: { farmerId: string }) {
  const profileQuery = useFarmerProfile(farmerId);
  const stockQuery = useFarmerStock(farmerId);

  const view = useMemo(
    () => (profileQuery.data ? toFarmerProfileView(profileQuery.data) : null),
    [profileQuery.data],
  );
  const stock = useMemo(() => pivotFarmerStock(stockQuery.data ?? []), [stockQuery.data]);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <BackToFarmers />

      {profileQuery.isPending ? <FarmerProfileSkeleton /> : null}

      {profileQuery.isError ? (
        getHttpStatusFromError(profileQuery.error) === 404 ? (
          <FarmerProfileNotFound />
        ) : (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(profileQuery.error, "Couldn't load this farmer.")}
          </p>
        )
      ) : null}

      {view ? (
        <>
          <FarmerDetailsCard farmer={view.farmer} stats={view.stats} />
          <FarmerProfileTabs
            contracts={view.contracts}
            dispatches={view.dispatches}
            stock={stock}
            fields={view.fields}
            farmerId={view.farmer.id}
          />
        </>
      ) : null}
    </div>
  );
}
