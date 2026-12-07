import type {
  ColumnFiltersState,
  ColumnOrderState,
  ColumnVisibilityState,
  GroupingState,
  SortingState,
} from '@tanstack/react-table';
import { SlidersHorizontalIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AnyActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import { ColumnsTab } from '@/features/field-operations/components/report/view-filters/ColumnsTab';
import { FiltersTab } from '@/features/field-operations/components/report/view-filters/FiltersTab';
import { OrganizeTab } from '@/features/field-operations/components/report/view-filters/OrganizeTab';
import type { ActivityReportColumnPreferencesApi } from '@/features/field-operations/lib/report/report-column-preferences';
import {
  DEFAULT_REPORT_DATE_RANGE,
  isReportDateRangeActive,
  isReportDateRangeDefault,
  type ReportDateRangeFilter,
} from '@/lib/report-date-range';
import { getReportDateRangeMeta } from '@/lib/report-date-range-meta';

function isDefaultDraft({
  preferences,
  columnFilters,
  columnVisibility,
  columnOrder,
  grouping,
  sorting,
  dateRangeFilter,
}: {
  preferences: ActivityReportColumnPreferencesApi;
  columnFilters: ColumnFiltersState;
  columnVisibility: ColumnVisibilityState;
  columnOrder: ColumnOrderState;
  grouping: GroupingState;
  sorting: SortingState;
  dateRangeFilter: ReportDateRangeFilter;
}) {
  const stored = preferences.getColumnPreferences();
  return (
    columnFilters.length === 0 &&
    grouping.length === 0 &&
    sorting.length === 0 &&
    isReportDateRangeDefault(dateRangeFilter) &&
    JSON.stringify(columnVisibility) === JSON.stringify(stored.columnVisibility) &&
    JSON.stringify(columnOrder) === JSON.stringify(stored.columnOrder)
  );
}

export function ViewFiltersSheet({
  table,
  preferences,
}: {
  table: AnyActivityReportTable;
  preferences: ActivityReportColumnPreferencesApi;
}) {
  const dateRangeMeta = getReportDateRangeMeta(table.options.meta);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('filters');
  const [filtersSessionKey, setFiltersSessionKey] = useState(0);
  const [draftColumnFilters, setDraftColumnFilters] = useState<ColumnFiltersState>([]);
  const [draftColumnVisibility, setDraftColumnVisibility] = useState<ColumnVisibilityState>({});
  const [draftColumnOrder, setDraftColumnOrder] = useState<ColumnOrderState>([]);
  const [draftGrouping, setDraftGrouping] = useState<GroupingState>([]);
  const [draftSorting, setDraftSorting] = useState<SortingState>([]);
  const [draftDateRangeFilter, setDraftDateRangeFilter] =
    useState<ReportDateRangeFilter>(DEFAULT_REPORT_DATE_RANGE);

  const filterCount =
    table.state.columnFilters.length +
    (dateRangeMeta && isReportDateRangeActive(dateRangeMeta.dateRangeFilter) ? 1 : 0);
  const hiddenCount = Object.values(table.state.columnVisibility).filter(
    (visible) => visible === false,
  ).length;
  const groupingCount = table.state.grouping.length;
  const sortCount = table.state.sorting.length;
  const activeCount = filterCount + groupingCount + sortCount + (hiddenCount > 0 ? 1 : 0);

  const resetDisabled = useMemo(
    () =>
      isDefaultDraft({
        preferences,
        columnFilters: draftColumnFilters,
        columnVisibility: draftColumnVisibility,
        columnOrder: draftColumnOrder,
        grouping: draftGrouping,
        sorting: draftSorting,
        dateRangeFilter: draftDateRangeFilter,
      }),
    [
      preferences,
      draftColumnFilters,
      draftColumnVisibility,
      draftColumnOrder,
      draftGrouping,
      draftSorting,
      draftDateRangeFilter,
    ],
  );

  const copyFromTable = () => {
    const state = table.state;
    setDraftColumnFilters(state.columnFilters);
    setDraftColumnVisibility(state.columnVisibility);
    setDraftColumnOrder(state.columnOrder);
    setDraftGrouping(state.grouping);
    setDraftSorting(state.sorting);
    setDraftDateRangeFilter(dateRangeMeta?.dateRangeFilter ?? DEFAULT_REPORT_DATE_RANGE);
    setFiltersSessionKey((key) => key + 1);
  };

  const applyDraft = (next: {
    columnFilters: ColumnFiltersState;
    columnVisibility: ColumnVisibilityState;
    columnOrder: ColumnOrderState;
    grouping: GroupingState;
    sorting: SortingState;
    dateRangeFilter: ReportDateRangeFilter;
  }) => {
    table.setColumnFilters(next.columnFilters);
    table.setColumnVisibility(next.columnVisibility);
    table.setColumnOrder(next.columnOrder);
    table.setGrouping(next.grouping);
    table.setSorting(next.sorting);
    table.setExpanded(next.grouping.length > 0 ? true : {});
    dateRangeMeta?.setDateRangeFilter(next.dateRangeFilter);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) copyFromTable();
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0 border-primary px-3 text-primary sm:min-h-8"
        >
          <SlidersHorizontalIcon data-icon="inline-start" />
          {activeCount > 0 ? `Customize report (${activeCount})` : 'Customize report'}
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex flex-col gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:w-1/3 data-[side=right]:sm:max-w-none"
      >
        <SheetHeader className="border-b">
          <SheetTitle>Customize report</SheetTitle>
          <SheetDescription className="hidden sm:block">
            Filter who appears, group and sort rows, then choose columns. Changes apply when you
            confirm.
          </SheetDescription>
        </SheetHeader>

        <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col gap-0">
          <div className="px-6 pt-4">
            <TabsList className="h-auto w-full flex-wrap">
              <TabsTrigger value="filters" className="gap-1.5">
                Filter
                {filterCount > 0 ? (
                  <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">
                    {filterCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="organize" className="gap-1.5">
                Grouping
                {groupingCount + sortCount > 0 ? (
                  <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">
                    {groupingCount + sortCount}
                  </span>
                ) : null}
              </TabsTrigger>
              <TabsTrigger value="columns" className="gap-1.5">
                Columns
                {hiddenCount > 0 ? (
                  <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">
                    {hiddenCount} hidden
                  </span>
                ) : null}
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            <TabsContent value="filters">
              <FiltersTab
                key={filtersSessionKey}
                table={table}
                columnFilters={draftColumnFilters}
                onColumnFiltersChange={setDraftColumnFilters}
                dateRangeFilter={draftDateRangeFilter}
                onDateRangeFilterChange={setDraftDateRangeFilter}
                dateRangeMeta={dateRangeMeta}
              />
            </TabsContent>
            <TabsContent value="organize">
              <OrganizeTab
                table={table}
                grouping={draftGrouping}
                sorting={draftSorting}
                onGroupingChange={setDraftGrouping}
                onSortingChange={setDraftSorting}
              />
            </TabsContent>
            <TabsContent value="columns">
              <ColumnsTab
                table={table}
                preferences={preferences}
                columnVisibility={draftColumnVisibility}
                columnOrder={draftColumnOrder}
                onColumnVisibilityChange={setDraftColumnVisibility}
                onColumnOrderChange={setDraftColumnOrder}
              />
            </TabsContent>
          </div>
        </Tabs>

        <SheetFooter className="border-t sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 sm:min-h-9"
            disabled={resetDisabled}
            onClick={() => {
              const stored = preferences.getColumnPreferences();
              const next = {
                columnFilters: [] as ColumnFiltersState,
                columnVisibility: stored.columnVisibility,
                columnOrder: stored.columnOrder,
                grouping: [] as GroupingState,
                sorting: [] as SortingState,
                dateRangeFilter: DEFAULT_REPORT_DATE_RANGE,
              };
              setDraftColumnFilters(next.columnFilters);
              setDraftColumnVisibility(next.columnVisibility);
              setDraftColumnOrder(next.columnOrder);
              setDraftGrouping(next.grouping);
              setDraftSorting(next.sorting);
              setDraftDateRangeFilter(next.dateRangeFilter);
              setFiltersSessionKey((key) => key + 1);
              applyDraft(next);
            }}
          >
            Reset
          </Button>
          <Button
            type="button"
            className="min-h-11 sm:min-h-9"
            onClick={() => {
              applyDraft({
                columnFilters: draftColumnFilters,
                columnVisibility: draftColumnVisibility,
                columnOrder: draftColumnOrder,
                grouping: draftGrouping,
                sorting: draftSorting,
                dateRangeFilter: draftDateRangeFilter,
              });
              setOpen(false);
            }}
          >
            Apply changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}