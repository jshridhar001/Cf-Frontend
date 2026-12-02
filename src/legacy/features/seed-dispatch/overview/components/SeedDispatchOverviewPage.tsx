import { useQueryClient } from '@tanstack/react-query';
import { getRouteApi, Link } from '@tanstack/react-router';
import { type PaginationState } from '@tanstack/react-table';
import {
  FileText,
  LayoutGrid,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Table2,
  Truck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { DatePickerInput, parseDateOnlyString } from '@/components/ui/date-picker';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { seedDispatchKeys } from '@/legacy/features/seed-dispatch/overview/api/query-keys';
import { useSeedDispatches } from '@/legacy/features/seed-dispatch/overview/api/use-seed-dispatches';
import { AwaitingRequisitionCard } from '@/legacy/features/seed-dispatch/overview/components/awaiting-requisition-card';
import { AwaitingRequisitionsTable } from '@/legacy/features/seed-dispatch/overview/components/awaiting-requisitions-table';
import { DataTable } from '@/legacy/features/seed-dispatch/overview/components/data-table';
import { DispatchCard } from '@/legacy/features/seed-dispatch/overview/components/dispatch-card';
import { DispatchPagination } from '@/legacy/features/seed-dispatch/overview/components/dispatch-pagination';
import { DispatchSummaryCards } from '@/legacy/features/seed-dispatch/overview/components/dispatch-summary-cards';
import { useAwaitingRequisitionsTable } from '@/legacy/features/seed-dispatch/overview/components/use-awaiting-requisitions-table';
import { useDispatchesTable } from '@/legacy/features/seed-dispatch/overview/components/use-dispatches-table';
import { ViewFiltersSheet } from '@/legacy/features/seed-dispatch/overview/components/view-filters/ViewFiltersSheet';
import {
  buildAwaitingLots,
  type DeliveryLotScope,
  deliveryCalendarDay,
  formatCalendarDayLabel,
  localCalendarDay,
  matchesAwaitingSearch,
  partitionDeliveryLots,
  summarizeAwaitingLots,
} from '@/legacy/features/seed-dispatch/overview/lib/awaiting-requisitions';
import {
  emptyGlobalFilter,
  isActiveCondition,
  isAdvancedGlobalFilter,
} from '@/legacy/features/seed-dispatch/overview/lib/filter-fns';
import {
  hasActiveFilters,
  type SeedDispatchSearch,
} from '@/legacy/features/seed-dispatch/overview/lib/search';
import { summarizeDispatches } from '@/legacy/features/seed-dispatch/overview/lib/summary';
import type { SeedDispatch, SeedDispatchStatus } from '@/legacy/features/seed-dispatch/overview/types';
import {
  formatSeedDispatchStatus,
  isSeedDispatchStatus,
  SEED_DISPATCH_PAGE_SIZE,
  SEED_DISPATCH_STATUSES,
} from '@/legacy/features/seed-dispatch/overview/types';
import { seedRequisitionKeys } from '@/legacy/features/seed-requisition/overview/api/query-keys';
import { useSeedRequisitions } from '@/legacy/features/seed-requisition/overview/api/use-seed-requisitions';
import { getApiErrorMessage } from '@/lib/api-client';

const ALL_STATUSES = 'all';
const overviewRoute = getRouteApi('/_authenticated/seed-dispatches/overview');

const DELIVERY_LOT_TABS: Array<{
  value: DeliveryLotScope;
  label: string;
  description: string;
}> = [
  {
    value: 'active',
    label: 'Active Requisitions',
    description: 'Approved deliveries that still have some acres or bags left to dispatch.',
  },
  {
    value: 'fulfilled',
    label: 'Fulfilled Requisitions',
    description: 'Approved deliveries with 0 acres or bags left. These have been fully dispatched.',
  },
];

function awaitingEmptyCopy(scope: DeliveryLotScope, lotDate: string, hasSearch: boolean) {
  const label = scope === 'fulfilled' ? 'fulfilled requisitions' : 'active requisitions';
  if (lotDate && hasSearch) {
    return {
      title: `No matching ${label} for ${formatCalendarDayLabel(lotDate)}`,
      description: `Nothing matches this search for ${formatCalendarDayLabel(lotDate)}.`,
    };
  }
  if (lotDate) {
    return {
      title: `No ${label} for ${formatCalendarDayLabel(lotDate)}`,
      description: 'Clear the date to see every approved delivery on this tab.',
    };
  }
  if (hasSearch) {
    return {
      title: `No matching ${label}`,
      description: 'Try a different search.',
    };
  }
  if (scope === 'fulfilled') {
    return {
      title: 'No fulfilled requisitions',
      description: 'Approved deliveries appear here once nothing is left to dispatch.',
    };
  }
  return {
    title: 'No active requisitions',
    description: 'Approved deliveries with quantity left will appear here.',
  };
}

type OverviewLayout = 'cards' | 'table';
const DESKTOP_LAYOUT_QUERY = '(min-width: 768px)';

function isOverviewLayout(value: string): value is OverviewLayout {
  return value === 'cards' || value === 'table';
}

function getDefaultOverviewLayout(): OverviewLayout {
  if (typeof window === 'undefined') return 'cards';
  return window.matchMedia(DESKTOP_LAYOUT_QUERY).matches ? 'table' : 'cards';
}

function includesFarmer(dispatch: SeedDispatch, farmerId: string) {
  return dispatch.dispatchRequisitions.some((stop) => stop.requisition.farmerId === farmerId);
}

type SeedDispatchListProps = {
  search: SeedDispatchSearch;
  onSearchChange: (updater: (prev: SeedDispatchSearch) => SeedDispatchSearch) => void;
  lockedFarmerId?: string;
};

function SeedDispatchOverviewSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <Skeleton className="hidden h-64 rounded-xl md:block" />
      <div className="grid gap-4 sm:grid-cols-2 md:hidden">
        <Skeleton className="h-40 rounded-4xl" />
        <Skeleton className="h-40 rounded-4xl" />
      </div>
    </div>
  );
}

export default function SeedDispatchOverviewPage() {
  const search = overviewRoute.useSearch();
  const navigate = overviewRoute.useNavigate();

  return (
    <SeedDispatchList
      search={search}
      onSearchChange={(updater) => {
        void navigate({ search: updater });
      }}
    />
  );
}

export function SeedDispatchList({
  search: listSearch,
  onSearchChange,
  lockedFarmerId,
}: SeedDispatchListProps) {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error, isFetching } = useSeedDispatches();
  const {
    data: requisitions,
    isPending: isRequisitionsPending,
    isError: isRequisitionsError,
    error: requisitionsError,
    isFetching: isRequisitionsFetching,
  } = useSeedRequisitions();
  const [search, setSearch] = useState('');
  const [lotDate, setLotDate] = useState('');
  const [lotScope, setLotScope] = useState<DeliveryLotScope>('active');
  const [layout, setLayout] = useState<OverviewLayout>(getDefaultOverviewLayout);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: SEED_DISPATCH_PAGE_SIZE,
  });

  const dispatchList = useMemo(() => {
    const rows = data ?? [];
    if (!lockedFarmerId) return rows;
    return rows.filter((dispatch) => includesFarmer(dispatch, lockedFarmerId));
  }, [data, lockedFarmerId]);
  const scopedRequisitions = useMemo(() => {
    const rows = requisitions ?? [];
    if (!lockedFarmerId) return rows;
    return rows.filter((requisition) => requisition.farmerId === lockedFarmerId);
  }, [requisitions, lockedFarmerId]);
  const hasSearch = search.trim().length > 0;
  const isAwaiting = listSearch.status === 'AWAITING_DISPATCH';
  const searchQuery = search.trim().toLowerCase();

  const awaitingLots = useMemo(
    () => buildAwaitingLots(scopedRequisitions, dispatchList),
    [scopedRequisitions, dispatchList],
  );
  const { active: activeLots, fulfilled: fulfilledLots } = useMemo(
    () => partitionDeliveryLots(awaitingLots),
    [awaitingLots],
  );
  const scopedAwaitingLots = lotScope === 'fulfilled' ? fulfilledLots : activeLots;
  const filteredAwaiting = useMemo(() => {
    return scopedAwaitingLots.filter((lot) => {
      if (lotDate && deliveryCalendarDay(lot.deliveryDate) !== lotDate) return false;
      if (searchQuery && !matchesAwaitingSearch(lot, searchQuery)) return false;
      return true;
    });
  }, [scopedAwaitingLots, lotDate, searchQuery]);
  const lotScopeTab =
    DELIVERY_LOT_TABS.find((tab) => tab.value === lotScope) ?? DELIVERY_LOT_TABS[0];
  const awaitingEmpty = awaitingEmptyCopy(lotScope, lotDate, hasSearch);

  const summary = useMemo(() => {
    const dispatchSummary = summarizeDispatches(dispatchList);
    return {
      ...dispatchSummary,
      AWAITING_DISPATCH: summarizeAwaitingLots(activeLots),
    };
  }, [activeLots, dispatchList]);

  const table = useDispatchesTable({
    data: dispatchList,
    pagination,
    onPaginationChange: setPagination,
    status: isAwaiting ? undefined : listSearch.status,
  });
  const awaitingTable = useAwaitingRequisitionsTable({
    data: filteredAwaiting,
    pagination,
    onPaginationChange: setPagination,
  });

  const pagedDispatches = table
    .getRowModel()
    .rows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const pagedAwaiting = awaitingTable.getRowModel().rows.map((row) => row.original);
  const tableFiltersActive =
    table.state.columnFilters.length > 0 ||
    table.state.grouping.length > 0 ||
    (isAdvancedGlobalFilter(table.state.globalFilter) &&
      table.state.globalFilter.conditions.some(isActiveCondition));
  const hasFilters = hasSearch || hasActiveFilters(listSearch) || tableFiltersActive;

  const setStatusFilter = (status: SeedDispatchStatus | undefined) => {
    onSearchChange((prev) => {
      if (!status) {
        const { status: _status, ...rest } = prev;
        return rest;
      }
      return { ...prev, status };
    });
  };

  const refreshList = () => {
    setSearch('');
    table.setGlobalFilter((current: unknown) => {
      const base = isAdvancedGlobalFilter(current) ? current : emptyGlobalFilter();
      return { ...base, manualSearch: '' };
    });
    table.resetSorting();
    void queryClient.invalidateQueries({ queryKey: seedDispatchKeys.lists() });
    if (isAwaiting) {
      void queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.list() });
    }
  };

  const listFetching = isFetching || (isAwaiting && isRequisitionsFetching);

  if ((isPending && data === undefined) || (isRequisitionsPending && requisitions === undefined)) {
    return <SeedDispatchOverviewSkeleton />;
  }

  return (
    <Tabs
      value={layout}
      onValueChange={(value) => {
        if (isOverviewLayout(value)) setLayout(value);
      }}
      className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6"
    >
      {lockedFarmerId ? null : (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
              <Truck className="size-4 text-primary" aria-hidden />
            </div>
            <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight">Seed Dispatches</h1>
          </div>
          <p className="hidden text-sm text-muted-foreground sm:block">
            Manage seed dispatches and track requisitions awaiting fulfillment.
          </p>
        </div>
      )}

      {data !== undefined && !isError ? (
        <DispatchSummaryCards
          summary={summary}
          selectedStatus={listSearch.status}
          onSelect={setStatusFilter}
        />
      ) : null}

      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Truck className="size-5 text-primary" />
          </div>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{isAwaiting ? 'Requisitions' : 'Dispatches'}</ItemTitle>
        </ItemContent>
        <ItemActions>
          <TabsList className="h-11 min-h-11 w-fit group-data-horizontal/tabs:h-11 md:h-9 md:min-h-9 md:group-data-horizontal/tabs:h-9">
            <TabsTrigger value="table" aria-label="Table layout" className="gap-1.5 px-2.5">
              <Table2 />
              <span className="hidden sm:inline">Table</span>
            </TabsTrigger>
            <TabsTrigger value="cards" aria-label="Cards layout" className="gap-1.5 px-2.5">
              <LayoutGrid />
              <span className="hidden sm:inline">Cards</span>
            </TabsTrigger>
          </TabsList>
          <Button variant="outline" size="sm" onClick={refreshList} disabled={listFetching}>
            {listFetching ? (
              <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
            ) : (
              <RefreshCw data-icon="inline-start" />
            )}
            Refresh
          </Button>
        </ItemActions>
      </Item>

      <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
        <div className="p-3 sm:p-4">
          <div className="relative w-full">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={
                isAwaiting
                  ? lotScope === 'fulfilled'
                    ? 'Search fulfilled requisitions...'
                    : 'Search active requisitions...'
                  : 'Search dispatches...'
              }
              className="w-full pl-10"
              inputMode="search"
              value={search}
              onChange={(event) => {
                const value = event.target.value;
                setSearch(value);
                table.setGlobalFilter((current: unknown) => {
                  const base = isAdvancedGlobalFilter(current) ? current : emptyGlobalFilter();
                  return { ...base, manualSearch: value };
                });
              }}
            />
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-3 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
            <Select
              value={listSearch.status ?? ALL_STATUSES}
              onValueChange={(value) => {
                if (!value) return;
                if (value === ALL_STATUSES) {
                  setStatusFilter(undefined);
                  return;
                }
                if (isSeedDispatchStatus(value)) setStatusFilter(value);
              }}
            >
              <SelectTrigger className="h-11 w-full min-w-0 sm:h-9 sm:w-52">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_STATUSES}>All statuses</SelectItem>
                {SEED_DISPATCH_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {formatSeedDispatchStatus(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {isAwaiting ? (
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <DatePickerInput
                  id="awaiting-lot-date"
                  className="w-full sm:w-52"
                  placeholder="All dates"
                  value={lotDate ? parseDateOnlyString(lotDate) : undefined}
                  onChange={(date) => {
                    setLotDate(date ? localCalendarDay(date) : '');
                    setPagination((current) => ({ ...current, pageIndex: 0 }));
                  }}
                />
                {lotDate ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-11 shrink-0 sm:h-9"
                    onClick={() => {
                      setLotDate('');
                      setPagination((current) => ({ ...current, pageIndex: 0 }));
                    }}
                  >
                    Clear
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 items-center gap-2 sm:shrink-0">
            {layout === 'table' && !isAwaiting ? (
              <ViewFiltersSheet table={table} onAppliedStatus={setStatusFilter} />
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
              asChild
            >
              <Link to="/seed-dispatches/report">
                <FileText data-icon="inline-start" />
                Reports
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11 shrink-0 md:hidden"
              aria-label="Reports"
              asChild
            >
              <Link to="/seed-dispatches/report">
                <FileText />
              </Link>
            </Button>
            <Button
              type="button"
              className="h-11 min-w-0 flex-1 gap-1.5 sm:h-9 sm:flex-none sm:w-auto"
              aria-label="Add dispatch"
              asChild
            >
              <Link to="/seed-dispatches/create">
                <Plus className="size-4 shrink-0" />
                <span className="hidden sm:inline">Add Dispatch</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {isAwaiting && !(isRequisitionsError && requisitions === undefined) ? (
        <Tabs
          value={lotScope}
          onValueChange={(value) => {
            if (value !== 'active' && value !== 'fulfilled') return;
            setLotScope(value);
            setPagination((current) => ({ ...current, pageIndex: 0 }));
          }}
          className="gap-2"
        >
          <TabsList
            aria-label="Approved requisitions"
            className="h-11 min-h-11 w-full justify-start overflow-x-auto group-data-horizontal/tabs:h-11 sm:w-fit md:h-9 md:min-h-9 md:group-data-horizontal/tabs:h-9"
          >
            {DELIVERY_LOT_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="shrink-0 px-4">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <p className="text-sm text-muted-foreground">{lotScopeTab.description}</p>
        </Tabs>
      ) : null}

      {isAwaiting ? (
        isRequisitionsError && requisitions === undefined ? (
          <Empty className="rounded-xl border bg-muted/10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Truck />
              </EmptyMedia>
              <EmptyTitle>Could not load requisitions</EmptyTitle>
              <EmptyDescription>{getApiErrorMessage(requisitionsError)}</EmptyDescription>
            </EmptyHeader>
            <Button
              variant="outline"
              className="mt-4"
              onClick={refreshList}
              disabled={listFetching}
            >
              {listFetching ? (
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
              ) : (
                <RefreshCw data-icon="inline-start" />
              )}
              Try again
            </Button>
          </Empty>
        ) : filteredAwaiting.length === 0 ? (
          <Empty className="rounded-xl border bg-muted/10">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Truck />
              </EmptyMedia>
              <EmptyTitle>{awaitingEmpty.title}</EmptyTitle>
              <EmptyDescription>{awaitingEmpty.description}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <TabsContent value="table" className="min-w-0">
              <AwaitingRequisitionsTable table={awaitingTable} />
            </TabsContent>
            <TabsContent value="cards">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {pagedAwaiting.map((lot) => (
                  <AwaitingRequisitionCard key={lot.id} lot={lot} />
                ))}
              </div>
            </TabsContent>
          </>
        )
      ) : isError && data === undefined ? (
        <Empty className="rounded-xl border bg-muted/10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Truck />
            </EmptyMedia>
            <EmptyTitle>Could not load dispatches</EmptyTitle>
            <EmptyDescription>{getApiErrorMessage(error)}</EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" className="mt-4" onClick={refreshList} disabled={listFetching}>
            {listFetching ? (
              <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
            ) : (
              <RefreshCw data-icon="inline-start" />
            )}
            Try again
          </Button>
        </Empty>
      ) : dispatchList.length === 0 ? (
        <Empty className="rounded-xl border bg-muted/10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Truck />
            </EmptyMedia>
            <EmptyTitle>{hasFilters ? 'No matching dispatches' : 'No dispatches yet'}</EmptyTitle>
            <EmptyDescription>
              {hasFilters
                ? 'Try a different search or status filter, or clear them.'
                : 'Add a dispatch to populate this overview.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <TabsContent value="table" className="min-w-0">
            <DataTable table={table} />
          </TabsContent>
          <TabsContent value="cards">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pagedDispatches.map((dispatch) => (
                <DispatchCard
                  key={dispatch.id}
                  dispatch={dispatch}
                  openOnClick={Boolean(lockedFarmerId)}
                />
              ))}
            </div>
          </TabsContent>
        </>
      )}

      {isAwaiting ? (
        requisitions !== undefined && !isRequisitionsError && filteredAwaiting.length > 0 ? (
          <DispatchPagination table={awaitingTable} />
        ) : null
      ) : data !== undefined && !isError ? (
        <DispatchPagination table={table} />
      ) : null}
    </Tabs>
  );
}
