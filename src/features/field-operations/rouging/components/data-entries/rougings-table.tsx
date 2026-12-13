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
  formatRougingDate,
  sumUniqueFieldAcres,
  totalRougingCount,
} from '@/features/field-operations/rouging/lib/format-rouging';
import type { Rouging } from '@/features/field-operations/rouging/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { formatUpTo2Decimals } from '@/lib/format-number';

interface RougingsTableProps {
  columns: ColumnDef<MasterTableFeatures, Rouging>[];
  data: Rouging[];
  onDisplayedRowCountChange?: (count: number) => void;
}

export function RougingsTable({ columns, data, onDisplayedRowCountChange }: RougingsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  });

  const farmerFilter = (table.getColumn('farmer')?.getFilterValue() as string | undefined) ?? '';
  const visibleRougings = table.getRowModel().rows.map((row) => row.original);
  const virusTotal = totalRougingCount(
    visibleRougings.map((rouging) => rouging.virusInfectedPlantsRemoved),
  );
  const offVarietyTotal = totalRougingCount(
    visibleRougings.map((rouging) => rouging.offVarietyTypeRemoval),
  );
  const acresTotal = formatUpTo2Decimals(sumUniqueFieldAcres(visibleRougings));
  const displayedRowCount = visibleRougings.length;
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
          {visibleRougings.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => {
                  const columnId = header.column.id;
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (columnId === 'acres') content = acresTotal;
                  if (columnId === 'virus') content = virusTotal;
                  if (columnId === 'offVariety') content = offVarietyTotal;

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
            const rouging = row.original;
            const farmer = rouging.field.farmer;
            const startDate = formatRougingDate(rouging.startDate);
            const endDate = formatRougingDate(rouging.endDate);

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{farmer.name}</ItemTitle>
                    <ItemDescription>
                      {[
                        farmer.station.name,
                        farmer.family?.name,
                        rouging.field.name,
                        `${formatUpTo2Decimals(rouging.field.acres)} ac`,
                      ]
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
                    Virus infected removed{' '}
                    {rouging.virusInfectedPlantsRemoved != null
                      ? formatUpTo2Decimals(rouging.virusInfectedPlantsRemoved)
                      : '—'}
                  </ItemDescription>
                  <ItemDescription>
                    Off-variety removed{' '}
                    {rouging.offVarietyTypeRemoval != null
                      ? formatUpTo2Decimals(rouging.offVarietyTypeRemoval)
                      : '—'}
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
      {visibleRougings.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground">
            {' '}
            · {acresTotal} acres · Virus infected removed {virusTotal} · Off-variety removed{' '}
            {offVarietyTotal}
          </span>
        </div>
      ) : null}
    </div>
  );
}
