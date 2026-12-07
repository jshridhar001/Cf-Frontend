import { ChevronDownIcon, SearchIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { cn } from '@/lib/utils';

function leafCount(row: {
  getIsGrouped: () => boolean;
  subRows: Array<{ getIsGrouped: () => boolean; subRows: unknown[] }>;
}): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child as typeof row), 0);
}

function groupLabel(row: {
  getVisibleCells: () => Array<{ getIsGrouped: () => boolean; getValue: () => unknown }>;
}) {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const value = groupedCell?.getValue();
  return value == null || value === '' ? 'Blank' : String(value);
}

export function ActivityReportTableView<TData extends { id: string }>({
  table,
  rowNoun,
  sumColumnIds,
  onDisplayedRowCountChange,
  renderMobileItem,
  renderFooterCell,
  mobileTotals,
}: {
  table: ActivityReportTable<TData>;
  rowNoun: { singular: string; plural: string };
  sumColumnIds: Set<string>;
  onDisplayedRowCountChange?: (count: number) => void;
  renderMobileItem: (row: TData) => ReactNode;
  renderFooterCell?: (columnId: string, index: number) => ReactNode;
  mobileTotals?: ReactNode;
}) {
  const rows = table.getRowModel().rows;
  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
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
          placeholder="Filter farmers…"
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
                                {count.toLocaleString('en-IN')}{' '}
                                {count === 1 ? rowNoun.singular : rowNoun.plural}
                              </span>
                            </span>
                          </div>
                        </TableCell>
                      );
                    }

                    if (row.getIsGrouped()) {
                      if (!sumColumnIds.has(cell.column.id)) {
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
          {filteredLeaves.length > 0 && renderFooterCell ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => (
                  <TableCell key={header.id} className="tabular-nums">
                    {renderFooterCell(header.column.id, index)}
                  </TableCell>
                ))}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {filteredLeaves.length ? (
          filteredLeaves.map((row) => <React.Fragment key={row.id}>{renderMobileItem(row)}</React.Fragment>)
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No results.
          </div>
        )}
        {filteredLeaves.length > 0 && mobileTotals ? (
          <div className="rounded-2xl border px-3.5 py-3 text-sm">{mobileTotals}</div>
        ) : null}
      </div>
    </div>
  );
}
