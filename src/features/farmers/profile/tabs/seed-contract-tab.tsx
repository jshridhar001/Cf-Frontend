import { ChevronDown, FileText } from 'lucide-react';
import { useMemo } from 'react';
import { PageCard, PageCardContent } from '@/components/page-card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Progress } from '@/components/ui/progress';
import {
  FarmerLink,
  InlineStat,
  SummaryStrip,
  TabEmpty,
  TabError,
  TabSkeleton,
} from '@/features/farmers/profile/components/profile-primitives';
import { formatAcres, formatBags, percentOf } from '@/features/farmers/profile/lib/profile-stats';
import { type TabProps, useTabScope } from '@/features/farmers/profile/tabs/use-tab-scope';
import {
  ContractLinks,
  RequisitionLine,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract } from '@/features/seed-contract/types';
import { getApiErrorMessage } from '@/lib/api-client';

function fulfilment(contract: SeedContract) {
  if (contract.requestedBags != null && contract.requestedBags > 0) {
    return {
      percent: percentOf(contract.fulfilledBags, contract.requestedBags),
      label: `${formatBags(contract.fulfilledBags)} of ${formatBags(contract.requestedBags)} bags`,
    };
  }
  const requested = Number(contract.requestedAcres);
  if (Number.isFinite(requested) && requested > 0) {
    return {
      percent: percentOf(Number(contract.fulfilledAcres), requested),
      label: `${formatAcres(contract.fulfilledAcres)} of ${formatAcres(requested)} acres`,
    };
  }
  return null;
}

function ContractCard({ contract, showFarmer }: { contract: SeedContract; showFarmer: boolean }) {
  const progress = fulfilment(contract);
  const hasLinks = Boolean(contract.engContractUrl || contract.hindiContractUrl);

  return (
    <PageCard className="gap-0 py-0 sm:py-0">
      <PageCardContent className="flex flex-col gap-4 py-4 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight">
              {contract.variety.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {contract.expectedSize
                ? `Expected size · ${contract.expectedSize.name}`
                : 'No size set'}
            </p>
          </div>
          <SeedContractStatusBadge status={contract.status} />
        </div>

        {showFarmer ? (
          <FarmerLink id={contract.farmer.id} name={contract.farmer.name} className="-mt-1" />
        ) : null}

        <dl className="grid grid-cols-3 gap-3 rounded-2xl bg-muted/50 px-3.5 py-3">
          <InlineStat
            label="Requested bags"
            value={contract.requestedBags != null ? formatBags(contract.requestedBags) : '—'}
          />
          <InlineStat
            label="Requested acres"
            value={contract.requestedAcres != null ? formatAcres(contract.requestedAcres) : '—'}
          />
          <InlineStat
            label="Contract date"
            value={formatContractDate(contract.contractDate) ?? '—'}
          />
        </dl>

        {progress ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">Fulfilled</span>
              <span className="text-muted-foreground tabular-nums">{progress.label}</span>
            </div>
            <Progress value={progress.percent} className="h-2" aria-label="Contract fulfilment" />
          </div>
        ) : null}

        {contract.remarks ? (
          <p className="rounded-xl border border-dashed px-3 py-2 text-sm text-muted-foreground">
            {contract.remarks}
          </p>
        ) : null}

        {hasLinks ? (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">Contract copy</span>
            <ContractLinks contract={contract} />
          </div>
        ) : null}
      </PageCardContent>

      <Collapsible className="border-t">
        <CollapsibleTrigger className="group flex h-12 w-full items-center justify-between gap-2 px-4 text-sm font-medium outline-none hover:bg-muted/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-6">
          <span>
            Requisitions
            <span className="ml-2 rounded-full bg-muted px-1.5 text-xs text-muted-foreground tabular-nums">
              {contract.requisitions.length}
            </span>
          </span>
          <ChevronDown
            className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          {contract.requisitions.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-muted-foreground sm:px-6">
              No requisitions raised against this contract yet.
            </p>
          ) : (
            <ul className="flex flex-col divide-y px-4 pb-2 sm:px-6">
              {contract.requisitions.map((requisition) => (
                <li key={requisition.id} className="py-3">
                  <RequisitionLine requisition={requisition} />
                </li>
              ))}
            </ul>
          )}
        </CollapsibleContent>
      </Collapsible>
    </PageCard>
  );
}

export function SeedContractTab(props: TabProps) {
  const { contracts, stats, contractsQuery, isScopePending, showFarmer } = useTabScope(props);

  const sorted = useMemo(
    () => [...contracts].sort((a, b) => (b.contractDate ?? '').localeCompare(a.contractDate ?? '')),
    [contracts],
  );

  if (contractsQuery.isPending || isScopePending) return <TabSkeleton />;
  if (contractsQuery.isError) {
    return (
      <TabError
        message={getApiErrorMessage(contractsQuery.error, 'Failed to load seed contracts.')}
        onRetry={() => void contractsQuery.refetch()}
      />
    );
  }
  if (sorted.length === 0) {
    return (
      <TabEmpty
        icon={FileText}
        title="No seed contracts"
        description={
          showFarmer
            ? 'No one in this family has a seed contract yet.'
            : 'This farmer does not have a seed contract yet.'
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <SummaryStrip>
        <InlineStat label="Contracts" value={stats.contracts} />
        <InlineStat label="Contracted bags" value={formatBags(stats.contractedBags)} />
        <InlineStat label="Contracted acres" value={formatAcres(stats.contractedAcres)} />
        <InlineStat label="Fulfilled bags" value={formatBags(stats.fulfilledBags)} />
      </SummaryStrip>
      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((contract) => (
          <ContractCard key={contract.id} contract={contract} showFarmer={showFarmer} />
        ))}
      </div>
    </div>
  );
}
