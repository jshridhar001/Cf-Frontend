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
import { SUM_AGGREGATED_COLUMN_IDS } from '@/features/transfer-stock/components/report/report-columns';
import type { TransferStockReportTable } from '@/features/transfer-stock/components/report/use-transfer-stock-report-table';
import { TransferStatusBadge } from '@/features/transfer-stock/components/transfer-status-badge';
import {
  formatReportBags,
  sumTransferBags,
} from '@/features/transfer-stock/lib/report-aggregates';
import { formatTransferDate } from '@/features/transfer-stock/types';
import { formatSeedSize } from '@/lib/format-seed-size';
import { cn } from '@/lib/utils';

type ReportRow = ReturnType<TransferStockReportTable['getRowModel']>['rows'][number];

function leafCount(row: ReportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

function groupLabel(row: ReportRow) {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const value = groupedCell?.getValue();
  return value == null || value === '' ? 'Blank' : String(value);
}

export function TransferStockReportTableView({
  table,
  onDisplayedRowCountChange,
}: {
  table: TransferStockReportTable;
  onDisplayedRowCountChange?: (count: number) => void;
}) {
  const rows = table.getRowModel().rows;
  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const bagsTotal = sumTransferBags(filteredLeaves);
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const visibleColumnCount = Math.max(1, table.getVisibleLeafColumns().length);
  const farmerFilter =
    typeof table.state.globalFilter === 'string' ? table.state.globalFilter : '';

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
          placeholder="Filter farmers, truck, destination…"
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

                  return (
                    <TableHead
                      key={header.id}
                      className="font-semibold"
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
                                {count.toLocaleString('en-IN')} {count === 1 ? 'line' : 'lines'}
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

                    return (
                      <TableCell key={cell.id}>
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
                  const columnId = header.column.id;
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (columnId === 'bags') content = formatReportBags(bagsTotal);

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
          filteredLeaves.map((row) => (
            <Item key={row.id} variant="outline" size="sm" className="items-start">
              <ItemHeader className="gap-3">
                <ItemContent className="min-w-0">
                  <ItemTitle>
                    {row.fromFarmerName} → {row.toFarmerName}
                  </ItemTitle>
                  <ItemDescription>
                    {[row.truckNumber, row.toLocation, row.varietyName]
                      .filter(Boolean)
                      .join(' · ')}
                  </ItemDescription>
                </ItemContent>
                <TransferStatusBadge status={row.status} />
              </ItemHeader>
              <ItemContent>
                <ItemDescription>
                  {formatSeedSize(row.sizeName)} · {row.generationName} · {row.bags} bags
                </ItemDescription>
                <ItemDescription>
                  {formatTransferDate(row.transferDate ?? row.createdAt)}
                </ItemDescription>
              </ItemContent>
            </Item>
          ))
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No results.
          </div>
        )}
      </ItemGroup>

      {filteredLeaves.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground"> · {formatReportBags(bagsTotal)} bags</span>
        </div>
      ) : null}
    </div>
  );
}
