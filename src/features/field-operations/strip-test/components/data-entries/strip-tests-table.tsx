import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { SearchIcon } from 'lucide-react';
import * as React from 'react';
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
  formatStripTestDate,
  formatTuberRecords,
  stripTestTableRows,
  totalStripTestPlants,
  totalTuberWeight,
} from '@/features/field-operations/strip-test/lib/format-strip-test';
import type {
  StripTestGroup,
  StripTestTableRow,
  StripTestType,
} from '@/features/field-operations/strip-test/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { formatUpTo2Decimals } from '@/lib/format-number';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';

interface StripTestsTableProps {
  columns: ColumnDef<MasterTableFeatures, StripTestTableRow>[];
  data: StripTestGroup[];
  type: StripTestType;
  onDisplayedRowCountChange?: (count: number) => void;
}

export function StripTestsTable({
  columns,
  data,
  type,
  onDisplayedRowCountChange,
}: StripTestsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const rows = React.useMemo(() => stripTestTableRows(data, type), [data, type]);

  const table = useTable({
    features: masterTableFeatures,
    data: rows,
    columns,
    getRowId: (row) => row.id,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  });

  const farmerFilter = (table.getColumn('farmer')?.getFilterValue() as string | undefined) ?? '';
  const visibleRows = table.getRowModel().rows.map((row) => row.original);
  const plantsTotal = totalStripTestPlants(visibleRows);
  const weightTotal = totalTuberWeight(visibleRows);
  const displayedRowCount = visibleRows.length;
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];

  React.useEffect(() => {
    onDisplayedRowCountChange?.(displayedRowCount);
  }, [displayedRowCount, onDisplayedRowCountChange]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <InputGroup className="w-full sm:max-w-xs">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          placeholder="Filter farmers…"
          value={farmerFilter}
          onChange={(event) => table.getColumn('farmer')?.setFilterValue(event.target.value)}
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
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {visibleRows.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => {
                  const columnId = header.column.id;
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (columnId === 'plants') content = plantsTotal;
                  if (columnId === 'tubers') content = `${weightTotal} kg`;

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
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => {
            const { group, strip } = row.original;
            const farmer = group.field.farmer;
            const startDate = formatStripTestDate(strip.startDate);
            const endDate = formatStripTestDate(strip.endDate);
            const tubers = formatTuberRecords(strip.tuberRecords);

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{farmer.name}</ItemTitle>
                    <ItemDescription>
                      {[farmer.station.name, farmer.family?.name, group.field.name, group.name]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>
                    {startDate ?? '—'}
                    {endDate ? ` – ${endDate}` : ''}
                  </ItemDescription>
                  <ItemDescription>
                    {formatUpTo2Decimals(strip.stripLength)} ×{' '}
                    {formatUpTo2Decimals(strip.stripWidth)} · {strip.numberOfPlants} plants ·{' '}
                    {strip.stemsPerPlant != null
                      ? formatUpTo2Decimals(strip.stemsPerPlant)
                      : '—'}{' '}
                    stems
                  </ItemDescription>
                  <ItemDescription>{tubers ?? '—'}</ItemDescription>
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
      {visibleRows.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground">
            {' '}
            · {plantsTotal} plants · {weightTotal} kg
          </span>
        </div>
      ) : null}
    </div>
  );
}
