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
import { formatPlantationDate } from '@/features/field-operations/plantation/lib/format-plantation';
import type { Plantation } from '@/features/field-operations/plantation/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { SeedContractStatusBadge } from '@/features/seed-contract/components/data-entries/contract-cells';

interface PlantationsTableProps {
  columns: ColumnDef<MasterTableFeatures, Plantation>[];
  data: Plantation[];
  onDisplayedRowCountChange?: (count: number) => void;
}

function totalBags(plantations: Plantation[]) {
  return plantations.reduce((total, plantation) => total + plantation.bagCount, 0);
}

function totalAcresPlanted(plantations: Plantation[]) {
  const cents = plantations.reduce((total, plantation) => {
    const value = Number(plantation.acresPlanted);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);

  return (cents / 100).toFixed(2);
}

export function PlantationsTable({
  columns,
  data,
  onDisplayedRowCountChange,
}: PlantationsTableProps) {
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
  const visiblePlantations = table.getRowModel().rows.map((row) => row.original);
  const bagsTotal = totalBags(visiblePlantations);
  const acresTotal = totalAcresPlanted(visiblePlantations);
  const displayedRowCount = visiblePlantations.length;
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
          {visiblePlantations.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => {
                  const columnId = header.column.id;
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (columnId === 'bags') content = bagsTotal;
                  if (columnId === 'acres') content = acresTotal;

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
            const plantation = row.original;
            const farmer = plantation.field.farmer;
            const startDate = formatPlantationDate(plantation.startDate);
            const endDate = formatPlantationDate(plantation.endDate);
            const dates = endDate ? `${startDate} – ${endDate}` : startDate;

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{farmer.name}</ItemTitle>
                    <ItemDescription>
                      {[farmer.station.name, farmer.family?.name, plantation.field.name]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                  {plantation.contract ? (
                    <SeedContractStatusBadge status={plantation.contract.status} />
                  ) : null}
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>
                    {plantation.variety.name} · {plantation.size.name}
                  </ItemDescription>
                  <ItemDescription>
                    {plantation.bagCount} bags · {plantation.acresPlanted} acres
                  </ItemDescription>
                  <ItemDescription>{dates ?? '—'}</ItemDescription>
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
      {visiblePlantations.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground">
            {' '}
            · {acresTotal} acres · {bagsTotal} bags
          </span>
        </div>
      ) : null}
    </div>
  );
}
