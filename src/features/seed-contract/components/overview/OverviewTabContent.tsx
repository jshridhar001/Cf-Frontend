import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { ContractedAreaBreakdown } from '@/features/seed-contract/components/overview/contracted-area-breakdown';
import { ContractedAreaSummary } from '@/features/seed-contract/components/overview/contracted-area-summary';
import { computeContractedArea } from '@/features/seed-contract/lib/contracted-area';
import { getApiErrorMessage } from '@/lib/api-client';

const SKELETON_KEYS = ['acres', 'bags'];

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className="h-28 rounded-4xl" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-4xl" />
      <Skeleton className="h-64 w-full rounded-4xl" />
    </div>
  );
}

export function OverviewTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();

  const contractedArea = useMemo(
    () => (contracts ? computeContractedArea(contracts) : null),
    [contracts],
  );

  if (isPending && contracts === undefined) return <OverviewSkeleton />;

  if (isError && contracts === undefined) {
    return (
      <p className="text-sm text-destructive">
        {getApiErrorMessage(error, 'Failed to load seed contracts.')}
      </p>
    );
  }

  if (!contracts || !contractedArea) return null;

  if (contracts.length === 0) {
    return (
      <PageCard>
        <PageCardHeader>
          <CardTitle>No seed contracts to analyze</CardTitle>
          <CardDescription>Rejected contracts are left out of the totals.</CardDescription>
        </PageCardHeader>
        <PageCardContent>
          <p className="text-sm text-muted-foreground">
            Add seed contracts under Data entries to see the dashboard.
          </p>
        </PageCardContent>
      </PageCard>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <ContractedAreaSummary analytics={contractedArea} />
      <ContractedAreaBreakdown
        title="By station"
        nameHeader="Station"
        rows={contractedArea.stations}
      />
      <ContractedAreaBreakdown
        title="By variety"
        nameHeader="Variety"
        rows={contractedArea.varieties}
      />
    </div>
  );
}
