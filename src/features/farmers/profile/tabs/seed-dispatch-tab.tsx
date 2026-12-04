import { MapPin, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent } from '@/components/page-card';
import {
  FarmerLink,
  FilterChips,
  InlineStat,
  SummaryStrip,
  TabEmpty,
  TabError,
  TabSkeleton,
} from '@/features/farmers/profile/components/profile-primitives';
import {
  formatBags,
  type ScopedDispatch,
  stopBags,
} from '@/features/farmers/profile/lib/profile-stats';
import { type TabProps, useTabScope } from '@/features/farmers/profile/tabs/use-tab-scope';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  SeedDispatchStatusBadge,
  SeedDispatchStopStatusBadge,
} from '@/features/seed-dispatch/components/data-entries/dispatch-cells';
import { formatDispatchQuantity } from '@/features/seed-dispatch/lib/format-seed-dispatch';
import type { SeedDispatchStop } from '@/features/seed-dispatch/types';
import { getApiErrorMessage } from '@/lib/api-client';

type StatusFilter = 'all' | 'IN_TRANSIT' | 'DELIVERED';

function dispatchDate(entry: ScopedDispatch) {
  return entry.dispatch.dispatchDate ?? entry.dispatch.createdAt;
}

function StopBlock({ stop, showFarmer }: { stop: SeedDispatchStop; showFarmer: boolean }) {
  const requested = formatDispatchQuantity(stop.requisition);
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-muted/40 p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p className="font-medium">{stop.contract.variety.name}</p>
          <p className="text-xs text-muted-foreground">
            {requested ? `Requested ${requested}` : 'Dispatched without a requisition'} ·{' '}
            {formatBags(stopBags(stop))} bags dispatched
          </p>
        </div>
        <SeedDispatchStopStatusBadge status={stop.status} />
      </div>
      {showFarmer ? (
        <FarmerLink id={stop.contract.farmer.id} name={stop.contract.farmer.name} />
      ) : null}
      {stop.sizeLines.length === 0 ? (
        <p className="text-sm text-muted-foreground">No bag lines recorded.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {stop.sizeLines.map((line) => (
            <li key={line.id} className="min-w-0 rounded-xl border bg-background px-3 py-2.5">
              <p className="font-heading text-lg leading-none font-semibold tabular-nums">
                {formatBags(line.bagQuantity)}
                <span className="ml-1 text-xs font-normal text-muted-foreground">bags</span>
              </p>
              <p className="mt-1.5 truncate text-xs font-medium">
                {line.size.name} · {line.generation.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">{line.facility.name}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DispatchCard({ entry, showFarmer }: { entry: ScopedDispatch; showFarmer: boolean }) {
  const { dispatch, stops } = entry;
  const bags = stops.reduce((total, stop) => total + stopBags(stop), 0);

  return (
    <PageCard className="gap-0 py-0 sm:py-0">
      <PageCardContent className="flex flex-col gap-4 py-4 sm:py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-heading text-lg leading-tight font-semibold tracking-tight">
              {formatContractDate(dispatchDate(entry)) ?? '—'}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="size-3.5" aria-hidden />
                {dispatch.truckNumber}
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{dispatch.toLocation}</span>
              </span>
            </p>
          </div>
          <SeedDispatchStatusBadge status={dispatch.status} />
        </div>

        <dl className="grid grid-cols-3 gap-3">
          <InlineStat label="Bags" value={formatBags(bags)} />
          <InlineStat label="Stops" value={stops.length} />
          <InlineStat
            label="Net weight"
            value={dispatch.netWeight ? `${dispatch.netWeight} kg` : '—'}
          />
        </dl>

        <div className="flex flex-col gap-3">
          {stops.map((stop) => (
            <StopBlock key={stop.id} stop={stop} showFarmer={showFarmer} />
          ))}
        </div>

        {dispatch.remarks ? (
          <p className="rounded-xl border border-dashed px-3 py-2 text-sm text-muted-foreground">
            {dispatch.remarks}
          </p>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}

export function SeedDispatchTab(props: TabProps) {
  const { dispatches, stats, dispatchesQuery, isScopePending, showFarmer } = useTabScope(props);
  const [filter, setFilter] = useState<StatusFilter>('all');

  const sorted = useMemo(
    () => [...dispatches].sort((a, b) => dispatchDate(b).localeCompare(dispatchDate(a))),
    [dispatches],
  );
  const visible = useMemo(
    () => (filter === 'all' ? sorted : sorted.filter((entry) => entry.dispatch.status === filter)),
    [sorted, filter],
  );

  if (dispatchesQuery.isPending || isScopePending) return <TabSkeleton />;
  if (dispatchesQuery.isError) {
    return (
      <TabError
        message={getApiErrorMessage(dispatchesQuery.error, 'Failed to load seed dispatches.')}
        onRetry={() => void dispatchesQuery.refetch()}
      />
    );
  }
  if (sorted.length === 0) {
    return (
      <TabEmpty
        icon={Truck}
        title="No seed dispatches"
        description="Seed sent to this farmer will show up here, with its bag lines and receipt status."
      />
    );
  }

  const count = (status: StatusFilter) =>
    status === 'all' ? sorted.length : sorted.filter((e) => e.dispatch.status === status).length;

  return (
    <div className="flex flex-col gap-4">
      <SummaryStrip>
        <InlineStat label="Dispatches" value={stats.dispatches.total} />
        <InlineStat label="Bags dispatched" value={formatBags(stats.dispatches.dispatchedBags)} />
        <InlineStat label="Bags delivered" value={formatBags(stats.dispatches.deliveredBags)} />
        <InlineStat label="In transit" value={stats.dispatches.inTransit} />
      </SummaryStrip>

      <FilterChips
        label="Filter by status"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All', count: count('all') },
          { value: 'IN_TRANSIT', label: 'In transit', count: count('IN_TRANSIT') },
          { value: 'DELIVERED', label: 'Delivered', count: count('DELIVERED') },
        ]}
      />

      {visible.length === 0 ? (
        <TabEmpty
          icon={Truck}
          title="Nothing matches this filter"
          description="Try a different status."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {visible.map((entry) => (
            <DispatchCard key={entry.dispatch.id} entry={entry} showFarmer={showFarmer} />
          ))}
        </div>
      )}
    </div>
  );
}
