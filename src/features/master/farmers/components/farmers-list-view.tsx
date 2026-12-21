import { useQueryClient } from '@tanstack/react-query';
import {
  LayoutGrid,
  ListTree,
  Loader2,
  RefreshCw,
  Search,
  Table2,
  Trash2Icon,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { farmersKeys } from '@/features/master/farmers/api/query-keys';
import { useFarmers } from '@/features/master/farmers/api/use-farmers';
import { DeleteAllFarmersDialog } from '@/features/master/farmers/components/delete-all-farmers-dialog';
import { DeleteFarmerDialog } from '@/features/master/farmers/components/delete-farmer-dialog';
import { FarmerCard } from '@/features/master/farmers/components/farmer-card';
import { FarmerDrawer } from '@/features/master/farmers/components/farmer-drawer';
import { FarmersDataTable } from '@/features/master/farmers/components/farmers-data-table';
import { useFarmersTable } from '@/features/master/farmers/components/use-farmers-table';
import { ViewFiltersSheet } from '@/features/master/farmers/components/view-filters/ViewFiltersSheet';
import {
  emptyGlobalFilter,
  isAdvancedGlobalFilter,
} from '@/features/master/farmers/lib/filter-fns';
import {
  buildFamilySearchIndex,
  FARMER_SORT_OPTIONS,
  type FarmerSortValue,
  farmerHasSeedContracts,
  filterAndSortFarmers,
  isFarmerSortValue,
  withFamilySearchText,
} from '@/features/master/farmers/lib/filter-sort';
import type { Farmer } from '@/features/master/farmers/types';
import { getApiErrorMessage } from '@/lib/api-client';

const DEFAULT_SORT: FarmerSortValue = 'account-asc';
const DESKTOP_LAYOUT_QUERY = '(min-width: 768px)';

type FarmersLayout = 'cards' | 'table';

type FarmersListViewProps = {
  enableTableLayout?: boolean;
  showMissingContractFilter?: boolean;
  onlyWithSeedContracts?: boolean;
  allowCreate?: boolean;
  allowDeleteAll?: boolean;
  linkToProfile?: boolean;
};

function isFarmersLayout(value: string): value is FarmersLayout {
  return value === 'cards' || value === 'table';
}

function getDefaultFarmersLayout(): FarmersLayout {
  if (typeof window === 'undefined') return 'cards';
  return window.matchMedia(DESKTOP_LAYOUT_QUERY).matches ? 'table' : 'cards';
}

function FarmersListSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-40 rounded-4xl" />
        <Skeleton className="h-40 rounded-4xl" />
        <Skeleton className="hidden h-40 rounded-4xl sm:block" />
      </div>
    </div>
  );
}

export function FarmersListView({
  enableTableLayout = false,
  showMissingContractFilter = false,
  onlyWithSeedContracts = false,
  allowCreate = true,
  allowDeleteAll = true,
  linkToProfile = false,
}: FarmersListViewProps) {
  const queryClient = useQueryClient();
  const { data: farmers, isPending, isError, error, isFetching } = useFarmers();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<FarmerSortValue>(DEFAULT_SORT);
  const [layout, setLayout] = useState<FarmersLayout>(getDefaultFarmersLayout);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingFarmer, setEditingFarmer] = useState<Farmer | null>(null);
  const [deletingFarmer, setDeletingFarmer] = useState<Farmer | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [onlyMissingContracts, setOnlyMissingContracts] = useState(false);

  const farmerRecords = useMemo(() => {
    const all = farmers ?? [];
    const rows = withFamilySearchText(all, buildFamilySearchIndex(all));
    if (!onlyWithSeedContracts) return rows;
    return rows.filter(farmerHasSeedContracts);
  }, [farmers, onlyWithSeedContracts]);

  const missingContractCount = useMemo(
    () => farmerRecords.filter((farmer) => !farmerHasSeedContracts(farmer)).length,
    [farmerRecords],
  );

  const farmerList = useMemo(() => {
    if (showMissingContractFilter && onlyMissingContracts) {
      return farmerRecords.filter((farmer) => !farmerHasSeedContracts(farmer));
    }
    return farmerRecords;
  }, [farmerRecords, onlyMissingContracts, showMissingContractFilter]);

  const allFarmersCount = farmerRecords.length;
  const canDeleteAll = allFarmersCount > 0;
  const hasSearch = search.trim().length > 0;

  const visibleFarmers = useMemo(
    () => filterAndSortFarmers(farmerList, search, sort),
    [farmerList, search, sort],
  );

  const showTable = enableTableLayout && layout === 'table';

  const table = useFarmersTable({
    data: farmerList,
    meta: {
      onEdit: setEditingFarmer,
      onDelete: setDeletingFarmer,
      linkToProfile,
    },
  });

  const peopleLabel = `${farmerList.length} ${farmerList.length === 1 ? 'farmer' : 'farmers'}`;
  const groupedByFamily = table.state.grouping.length === 1 && table.state.grouping[0] === 'family';

  const toggleFamilyGrouping = () => {
    if (groupedByFamily) {
      table.setGrouping([]);
      table.setExpanded({});
      return;
    }
    table.setGrouping(['family']);
    table.setExpanded(true);
  };

  const refreshList = () => {
    setSearch('');
    setSort(DEFAULT_SORT);
    setOnlyMissingContracts(false);
    table.setGlobalFilter(emptyGlobalFilter());
    table.resetSorting();
    table.resetColumnFilters();
    table.resetGrouping();
    table.setExpanded({});
    void queryClient.invalidateQueries({ queryKey: farmersKeys.list() });
  };

  if (isPending && farmers === undefined) {
    return <FarmersListSkeleton />;
  }

  const emptyState =
    isError && farmers === undefined ? (
      <Empty className="rounded-xl border bg-muted/10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users />
          </EmptyMedia>
          <EmptyTitle>Could not load farmers</EmptyTitle>
          <EmptyDescription>{getApiErrorMessage(error)}</EmptyDescription>
        </EmptyHeader>
        <Button variant="outline" className="mt-4" onClick={refreshList} disabled={isFetching}>
          {isFetching ? (
            <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
          ) : (
            <RefreshCw data-icon="inline-start" />
          )}
          Try again
        </Button>
      </Empty>
    ) : visibleFarmers.length === 0 ? (
      <Empty className="rounded-xl border bg-muted/10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users />
          </EmptyMedia>
          <EmptyTitle>
            {hasSearch
              ? 'No matching farmers'
              : onlyMissingContracts
                ? 'No farmers without a seed contract'
                : onlyWithSeedContracts
                  ? 'No farmers with a seed contract'
                  : 'No farmers yet'}
          </EmptyTitle>
          <EmptyDescription>
            {hasSearch
              ? 'Try a different name or clear the search.'
              : onlyMissingContracts
                ? 'Every farmer has at least one seed contract.'
                : onlyWithSeedContracts
                  ? 'A farmer shows up here once they have a seed contract.'
                  : 'Add a farmer to populate this list.'}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    ) : null;

  const listBody =
    emptyState ??
    (showTable ? (
      <FarmersDataTable table={table} />
    ) : (
      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleFarmers.map((farmer) => (
          <FarmerCard
            key={farmer.id}
            farmer={farmer}
            onEdit={setEditingFarmer}
            onDelete={setDeletingFarmer}
            linkToProfile={linkToProfile}
          />
        ))}
      </div>
    ));

  const missingContractLabel = `${missingContractCount} ${
    missingContractCount === 1 ? 'farmer has' : 'farmers have'
  } no seed contract`;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      {showMissingContractFilter ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <p className="text-sm leading-none font-medium">{missingContractLabel}</p>
          <Button
            type="button"
            variant={onlyMissingContracts ? 'secondary' : 'outline'}
            className="h-11 w-full sm:h-9 sm:w-auto"
            aria-pressed={onlyMissingContracts}
            disabled={!onlyMissingContracts && missingContractCount === 0}
            onClick={() => setOnlyMissingContracts((current) => !current)}
          >
            {onlyMissingContracts ? 'Show all farmers' : 'Show these farmers'}
          </Button>
        </div>
      ) : null}
      <Item variant="outline" size="sm">
        <ItemMedia variant="icon">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
            <Users className="size-5 text-primary" />
          </div>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{peopleLabel}</ItemTitle>
        </ItemContent>
        <ItemActions>
          {enableTableLayout ? (
            <Tabs
              value={layout}
              onValueChange={(value) => {
                if (isFarmersLayout(value)) setLayout(value);
              }}
            >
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
            </Tabs>
          ) : null}
          <Button variant="outline" size="sm" onClick={refreshList} disabled={isFetching}>
            {isFetching ? (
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
              placeholder="Search by farmer or family name"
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

        <div
          className={
            showTable
              ? 'flex flex-col gap-3 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:p-4'
              : 'flex flex-col gap-3 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:p-4'
          }
        >
          {showTable ? null : (
            <Select
              value={sort}
              onValueChange={(value) => {
                if (value && isFarmerSortValue(value)) setSort(value);
              }}
            >
              <SelectTrigger className="h-11 w-full min-w-0 sm:h-9 sm:w-55">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {FARMER_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex min-w-0 items-center gap-2 sm:shrink-0">
            {showTable ? (
              <>
                <Button
                  type="button"
                  variant={groupedByFamily ? 'secondary' : 'outline'}
                  size="icon"
                  className="size-11 shrink-0 rounded-full md:hidden"
                  aria-label={groupedByFamily ? 'Ungroup families' : 'Group by family'}
                  aria-pressed={groupedByFamily}
                  onClick={toggleFamilyGrouping}
                >
                  <ListTree />
                </Button>
                <Button
                  type="button"
                  variant={groupedByFamily ? 'secondary' : 'outline'}
                  size="sm"
                  className="hidden md:inline-flex"
                  aria-pressed={groupedByFamily}
                  onClick={toggleFamilyGrouping}
                >
                  <ListTree data-icon="inline-start" />
                  {groupedByFamily ? 'Ungroup' : 'Group families'}
                </Button>
                <ViewFiltersSheet table={table} />
              </>
            ) : null}
            {allowDeleteAll ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="size-11 shrink-0 rounded-full md:hidden"
                  aria-label="Delete all farmers"
                  disabled={!canDeleteAll}
                  onClick={() => setDeleteAllOpen(true)}
                >
                  <Trash2Icon />
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="hidden md:inline-flex"
                  disabled={!canDeleteAll}
                  onClick={() => setDeleteAllOpen(true)}
                >
                  <Trash2Icon data-icon="inline-start" />
                  Delete All
                </Button>
              </>
            ) : null}
            {allowCreate ? (
              <Button
                type="button"
                variant="secondary"
                className="h-11 min-w-0 flex-1 gap-1.5 sm:h-9 sm:flex-none sm:w-auto"
                onClick={() => setCreateOpen(true)}
                aria-label="Add farmer"
              >
                <UserPlus className="size-4 shrink-0" />
                <span className="hidden sm:inline">Add Farmer</span>
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {listBody}

      <FarmerDrawer
        farmer={editingFarmer}
        open={createOpen || editingFarmer !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreateOpen(false);
            setEditingFarmer(null);
          }
        }}
      />
      <DeleteFarmerDialog
        farmer={deletingFarmer}
        open={deletingFarmer !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingFarmer(null);
        }}
      />
      {allowDeleteAll ? (
        <DeleteAllFarmersDialog
          open={deleteAllOpen}
          onOpenChange={setDeleteAllOpen}
          count={allFarmersCount}
        />
      ) : null}
    </div>
  );
}
