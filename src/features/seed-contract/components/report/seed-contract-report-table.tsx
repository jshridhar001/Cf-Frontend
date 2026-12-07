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
import {
  ContractLinks,
  RequisitionDetails,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import { SUM_AGGREGATED_COLUMN_IDS } from '@/features/seed-contract/components/report/report-columns';
import type { SeedContractReportTable } from '@/features/seed-contract/components/report/use-seed-contract-report-table';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  formatReportAcres,
  formatReportBags,
  sumContractAcres,
  sumContractBags,
} from '@/features/seed-contract/lib/report-aggregates';
import { cn } from '@/lib/utils';

type ReportRow = ReturnType<SeedContractReportTable['getRowModel']>['rows'][number];

function leafCount(row: ReportRow): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafCount(child), 0);
}

function groupLabel(row: ReportRow) {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const value = groupedCell?.getValue();
  return value == null || value === '' ? 'Blank' : String(value);
}

export function SeedContractReportTable({
  table,
  onDisplayedRowCountChange,
}: {
  table: SeedContractReportTable;
  onDisplayedRowCountChange?: (count: number) => void;
}) {
  const rows = table.getRowModel().rows;
  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const bagsTotal = sumContractBags(filteredLeaves);
  const acresTotal = sumContractAcres(filteredLeaves);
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
                                {count === 1 ? 'contract' : 'contracts'}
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
                      <TableCell
                        key={cell.id}
                        className={
                          cell.column.id === 'requisitions' ? 'whitespace-normal' : undefined
                        }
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
                  const columnId = header.column.id;
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (columnId === 'bags') content = formatReportBags(bagsTotal);
                  if (columnId === 'acres') content = formatReportAcres(acresTotal);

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
          filteredLeaves.map((contract) => {
            const quantity =
              contract.requestedBags != null
                ? `${contract.requestedBags} bags`
                : contract.requestedAcres != null
                  ? `${contract.requestedAcres} acres`
                  : null;

            return (
              <Item key={contract.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{contract.farmer.name}</ItemTitle>
                    <ItemDescription>
                      {[
                        contract.farmer.station.name,
                        contract.farmer.family?.name,
                        contract.variety.name,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                  <SeedContractStatusBadge status={contract.status} />
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>{quantity ?? '—'}</ItemDescription>
                  <ItemDescription>{formatContractDate(contract.contractDate) ?? '—'}</ItemDescription>
                  <RequisitionDetails requisitions={contract.requisitions} />
                  {contract.engContractUrl || contract.hindiContractUrl ? (
                    <ContractLinks contract={contract} />
                  ) : null}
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
            · {formatReportAcres(acresTotal)} acres · {formatReportBags(bagsTotal)} bags
          </span>
        </div>
      ) : null}
    </div>
  );
}
