import { useMemo } from 'react';
import { PageCard, PageCardContent } from '@/components/page-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMasterReport } from '@/features/cf-report/api/use-master-report';
import { FarmerSummaryTable } from '@/features/cf-report/components/overview/farmer-summary-table';
import {
  formatReportDateTime,
  formatTotal,
  sumSummaries,
} from '@/features/cf-report/lib/format-cf-report';
import { getApiErrorMessage } from '@/lib/api-client';

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <PageCard className="gap-1 py-3 sm:gap-2 sm:py-5">
      <PageCardContent className="flex flex-col gap-1">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </span>
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </PageCardContent>
    </PageCard>
  );
}

export function OverviewTabContent() {
  const { data: report, isPending, isError, error } = useMasterReport();

  const totals = useMemo(() => (report ? sumSummaries(report.farmers) : null), [report]);
  const generatedAt = report ? formatReportDateTime(report.generatedAt) : null;

  if (isPending && report === undefined) {
    return (
      <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
        <Skeleton className="h-24 w-full rounded-4xl" />
        <Skeleton className="h-24 w-full rounded-4xl" />
        <Skeleton className="h-96 w-full rounded-4xl" />
      </div>
    );
  }

  if (!report || !totals) {
    return (
      <p className="text-sm text-destructive">
        {isError ? getApiErrorMessage(error, 'Failed to load the CF report.') : null}
      </p>
    );
  }

  const counts = [
    ['Farmers', report.totals.farmers],
    ['Contracts', report.totals.contracts],
    ['Requisitions', report.totals.requisitions],
    ['Dispatches', report.totals.dispatches],
    ['Fields', report.totals.fields],
    ['Plantations', report.totals.plantations],
    ['Field visits', report.totals.fieldVisits],
  ] as const;

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {generatedAt ? (
        <p className="text-sm text-muted-foreground">Generated {generatedAt}</p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-7">
        {counts.map(([label, value]) => (
          <StatCard key={label} label={label} value={formatTotal(value)} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <StatCard
          label="Contracted"
          value={`${formatTotal(totals.contractedBags)} bags`}
          hint={`${formatTotal(totals.contractedAcres)} acres`}
        />
        <StatCard
          label="Requisitioned"
          value={`${formatTotal(totals.requisitionedBags)} bags`}
          hint={
            totals.rejectedRequisitions > 0
              ? `${formatTotal(totals.requisitionedAcres)} acres · ${totals.rejectedRequisitions} rejected`
              : `${formatTotal(totals.requisitionedAcres)} acres`
          }
        />
        <StatCard
          label="Dispatched"
          value={`${formatTotal(totals.dispatchedBags)} bags`}
          hint={`${formatTotal(totals.dispatchedAcres)} acres`}
        />
        <StatCard
          label="Remaining to dispatch"
          value={`${formatTotal(totals.remainingBags)} bags`}
          hint={`${formatTotal(totals.remainingAcres)} acres`}
        />
        <StatCard
          label="Remaining to request"
          value={`${formatTotal(totals.remainingToRequestBags)} bags`}
          hint={`${formatTotal(totals.remainingToRequestAcres)} acres`}
        />
        <StatCard
          label="Field acres"
          value={formatTotal(totals.totalAcres)}
          hint="Across all farmer fields"
        />
        <StatCard
          label="Acres planted"
          value={formatTotal(totals.totalAcresPlanted)}
          hint="Across all plantations"
        />
      </div>

      <FarmerSummaryTable farmers={report.farmers} />
    </div>
  );
}
