import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { ContractedAreaBreakdown } from '@/features/seed-contract/components/overview/contracted-area-breakdown';
import { ContractedAreaSummary } from '@/features/seed-contract/components/overview/contracted-area-summary';
import { useSeedRequisitions } from '@/features/seed-requisition/api/use-seed-requisitions';
import {
  ExtraBagsTable,
  RemainingContractsTable,
} from '@/features/seed-requisition/components/overview/contract-gap-tables';
import {
  extraBagRows,
  remainingContractRows,
} from '@/features/seed-requisition/lib/overview-contract-gaps';
import { computeRequisitionedArea } from '@/features/seed-requisition/lib/requisition-quantity';
import { getApiErrorMessage } from '@/lib/api-client';

const SKELETON_KEYS = ['acres', 'bags'];

const SUMMARY_LABELS = {
  acres: 'Total requisitioned acres',
  bags: 'Total requisitioned bags',
} as const;

const BREAKDOWN_DESCRIPTION =
  'Requisitioned acres and bags, with approved, pending, and rejected amounts.';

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
  const {
    data: requisitions,
    isPending: requisitionsPending,
    isError: requisitionsError,
    error: requisitionsLoadError,
  } = useSeedRequisitions();
  const {
    data: contracts,
    isPending: contractsPending,
    isError: contractsError,
    error: contractsLoadError,
  } = useSeedContracts();

  const requisitionedArea = useMemo(
    () => (requisitions ? computeRequisitionedArea(requisitions) : null),
    [requisitions],
  );
  const remainingRows = useMemo(() => remainingContractRows(contracts ?? []), [contracts]);
  const bagRows = useMemo(() => extraBagRows(contracts ?? []), [contracts]);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {requisitionsPending && requisitions === undefined ? <OverviewSkeleton /> : null}

      {requisitionsError && requisitions === undefined ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(requisitionsLoadError, 'Failed to load seed requisitions.')}
        </p>
      ) : null}

      {requisitions && requisitionedArea && requisitions.length === 0 ? (
        <PageCard>
          <PageCardHeader>
            <CardTitle>No seed requisitions to analyze</CardTitle>
            <CardDescription>
              Approved, pending, and rejected requisitions are summarized here.
            </CardDescription>
          </PageCardHeader>
          <PageCardContent>
            <p className="text-sm text-muted-foreground">
              Add seed requisitions under Data entries to see the dashboard.
            </p>
          </PageCardContent>
        </PageCard>
      ) : null}

      {requisitions && requisitionedArea && requisitions.length > 0 ? (
        <>
          <ContractedAreaSummary analytics={requisitionedArea} labels={SUMMARY_LABELS} />
          <ContractedAreaBreakdown
            title="By station"
            nameHeader="Station"
            rows={requisitionedArea.stations}
            description={BREAKDOWN_DESCRIPTION}
          />
          <ContractedAreaBreakdown
            title="By variety"
            nameHeader="Variety"
            rows={requisitionedArea.varieties}
            description={BREAKDOWN_DESCRIPTION}
          />
        </>
      ) : null}

      {contractsPending && contracts === undefined ? (
        <Skeleton className="h-64 w-full rounded-4xl" />
      ) : null}

      {contractsError && contracts === undefined ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(contractsLoadError, 'Failed to load seed contracts.')}
        </p>
      ) : null}

      {contracts ? (
        <>
          <RemainingContractsTable rows={remainingRows} />
          <ExtraBagsTable rows={bagRows} />
        </>
      ) : null}
    </div>
  );
}
