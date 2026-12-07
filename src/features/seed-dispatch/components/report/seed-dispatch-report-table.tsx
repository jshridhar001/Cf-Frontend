import { ChevronDownIcon, SearchIcon } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  lotSize,
  SeedDispatchStatusBadge,
  SeedDispatchStopStatusBadge,
} from '@/features/seed-dispatch/components/data-entries/dispatch-cells';
import {
  QUANTITY_COLUMN_IDS,
  SUM_AGGREGATED_COLUMN_IDS,
} from '@/features/seed-dispatch/components/report/report-columns';
import type { SeedDispatchReportTable as SeedDispatchReportTableApi } from '@/features/seed-dispatch/components/report/use-seed-dispatch-report-table';
import {
  buildDispatchSpanMap,
  spanPlacementFor,
} from '@/features/seed-dispatch/lib/dispatch-report-spans';
import {
  formatDispatchedBags,
  formatDispatchQuantity,
} from '@/features/seed-dispatch/lib/format-seed-dispatch';
import {
  formatReportAcres,
  formatReportBags,
  sumContractAcresFromRows,
  sumContractBagsFromRows,
  sumDispatchedQuantity,
  sumRequestedAcresFromRows,
  sumRequestedBagsFromRows,
} from '@/features/seed-dispatch/lib/report-aggregates';
import type { SeedDispatchReportColumnMeta } from '@/features/seed-dispatch/lib/report-table-features';
import { cn } from '@/lib/utils';

type ReportRow = ReturnType<SeedDispatchReportTableApi['getRowModel']>['rows'][number];

function leafCount(row: ReportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

function groupLabel(row: ReportRow) {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const value = groupedCell?.getValue();
  return value == null || value === '' ? 'Blank' : String(value);
}

function footerTotalForColumn(
  columnId: string,
  totals: {
    contractBags: number;
    contractAcres: number;
    requestedBags: number;
    requestedAcres: number;
    dispatchedQuantity: number;
  },
): string | null {
  switch (columnId) {
    case 'contractBags':
      return formatReportBags(totals.contractBags);
    case 'contractAcres':
      return formatReportAcres(totals.contractAcres);
    case 'requestedBags':
      return formatReportBags(totals.requestedBags);
    case 'requestedAcres':
      return formatReportAcres(totals.requestedAcres);
    case 'dispatchedQuantity':
      return formatReportBags(totals.dispatchedQuantity);
    default:
      return null;
  }
}

export function SeedDispatchReportTable({
  table,
  onDisplayedRowCountChange,
}: {
  table: SeedDispatchReportTableApi;
  onDisplayedRowCountChange?: (count: number) => void;
}) {
  const rows = table.getRowModel().rows;
  const spanMap = React.useMemo(
    () =>
      buildDispatchSpanMap(
        rows.map((row) => ({
          id: row.id,
          isGrouped: row.getIsGrouped(),
          original: row.original,
        })),
      ),
    [rows],
  );
  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const totals = {
    contractBags: sumContractBagsFromRows(filteredLeaves),
    contractAcres: sumContractAcresFromRows(filteredLeaves),
    requestedBags: sumRequestedBagsFromRows(filteredLeaves),
    requestedAcres: sumRequestedAcresFromRows(filteredLeaves),
    dispatchedQuantity: sumDispatchedQuantity(filteredLeaves),
  };
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const visibleColumnCount = Math.max(1, table.getVisibleLeafColumns().length);
  const farmerFilter = typeof table.state.globalFilter === 'string' ? table.state.globalFilter : '';

  React.useEffect(() => {
    onDisplayedRowCountChange?.(filteredLeaves.length);
  }, [filteredLeaves.length, onDisplayedRowCountChange]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <InputGroup className="w-full sm:max-w-xs">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Filter farmers or truck…"
          value={farmerFilter}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
        />
      </InputGroup>

      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <Table>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const alignRight = QUANTITY_COLUMN_IDS.has(header.column.id);

                  return (
                    <TableHead
                      key={header.id}
                      className={cn('font-semibold', alignRight && 'text-right')}
                      aria-sort={canSort ? ariaSortValue(sorted) : undefined}
                    >
                      {header.isPlaceholder ? null : (
                        <MasterTableSortHeader
                          canSort={canSort}
                          sorted={sorted}
                          onToggle={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                        </MasterTableSortHeader>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    row.getIsGrouped() &&
                      'bg-muted/70 shadow-[inset_3px_0_0_0] shadow-primary/35 hover:bg-muted/80',
                  )}
                >
                  {row.getVisibleCells().map((cell) => {
                    if (cell.getIsPlaceholder()) {
                      return <TableCell key={cell.id} />;
                    }

                    if (cell.getIsGrouped()) {
                      const count = leafCount(row);
                      return (
                        <TableCell key={cell.id}>
                          <div
                            className="flex min-w-0 items-center gap-2"
                            style={{ paddingInlineStart: row.depth * 16 }}
                          >
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="size-7"
                              aria-label={row.getIsExpanded() ? 'Collapse group' : 'Expand group'}
                              onClick={row.getToggleExpandedHandler()}
                            >
                              <ChevronDownIcon
                                className={cn(
                                  'size-4 transition-transform',
                                  row.getIsExpanded() ? 'rotate-0' : '-rotate-90',
                                )}
                              />
                            </Button>
                            <span className="min-w-0 truncate font-medium">
                              {groupLabel(row)}
                              <span className="ml-2 font-normal text-muted-foreground">
                                {count.toLocaleString('en-IN')} {count === 1 ? 'row' : 'rows'}
                              </span>
                            </span>
                          </div>
                        </TableCell>
                      );
                    }

                    if (row.getIsGrouped()) {
                      if (!SUM_AGGREGATED_COLUMN_IDS.has(cell.column.id)) {
                        return <TableCell key={cell.id} />;
                      }
                      return (
                        <TableCell key={cell.id} className="font-semibold tabular-nums">
                          <table.FlexRender cell={cell} />
                        </TableCell>
                      );
                    }

                    const meta = cell.column.columnDef.meta as
                      | SeedDispatchReportColumnMeta
                      | undefined;
                    const placement = spanPlacementFor(spanMap.get(row.id), meta?.spanLevel);
                    if (placement.kind === 'covered') return null;

                    const alignRight = QUANTITY_COLUMN_IDS.has(cell.column.id);

                    return (
                      <TableCell
                        key={cell.id}
                        rowSpan={placement.span > 1 ? placement.span : undefined}
                        className={cn(
                          'align-top',
                          cell.column.id === 'remarks' && 'whitespace-normal',
                          cell.column.id === 'farmer' && 'min-w-48 whitespace-normal',
                          alignRight && 'text-right',
                        )}
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={visibleColumnCount} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {filteredLeaves.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => {
                  const columnTotal = footerTotalForColumn(header.column.id, totals);
                  const content: React.ReactNode =
                    index === 0 && columnTotal == null ? 'Total' : columnTotal;

                  return (
                    <TableCell key={header.id} className="tabular-nums">
                      {content}
                    </TableCell>
                  );
                })}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {filteredLeaves.length ? (
          filteredLeaves.map((reportRow) => {
            const farmerName = reportRow.stop?.contract.farmer.name ?? '—';
            const quantity =
              formatDispatchedBags(reportRow.line ? [reportRow.line] : []) ??
              formatDispatchQuantity(reportRow.stop?.requisition ?? null) ??
              '—';

            return (
              <Item key={reportRow.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{farmerName}</ItemTitle>
                    <ItemDescription>
                      {[
                        reportRow.dispatch.truckNumber,
                        reportRow.stop?.contract.farmer.station.name,
                        reportRow.stop?.contract.variety.name,
                        lotSize(reportRow.line),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                  <div className="flex flex-col items-end gap-1">
                    <SeedDispatchStatusBadge status={reportRow.dispatch.status} />
                    {reportRow.stop ? (
                      <SeedDispatchStopStatusBadge status={reportRow.stop.status} />
                    ) : null}
                  </div>
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>{quantity}</ItemDescription>
                  <ItemDescription>
                    {formatContractDate(reportRow.dispatch.dispatchDate) ?? '—'}
                  </ItemDescription>
                </ItemContent>
              </Item>
            );
          })
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No results.
          </div>
        )}
      </ItemGroup>

      {filteredLeaves.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground">
            {' '}
            · Contract {formatReportBags(totals.contractBags)} bags /{' '}
            {formatReportAcres(totals.contractAcres)} acres · Requested{' '}
            {formatReportBags(totals.requestedBags)} bags /{' '}
            {formatReportAcres(totals.requestedAcres)} acres · Dispatched{' '}
            {formatReportBags(totals.dispatchedQuantity)} bags
          </span>
        </div>
      ) : null}
    </div>
  );
}
