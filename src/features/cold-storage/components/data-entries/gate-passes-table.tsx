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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  formatGatePassDate,
  formatGatePassStatus,
  totalGatePassQuantity,
} from '@/features/cold-storage/lib/format-cold-storage';
import type { ColdStorageGatePass } from '@/features/cold-storage/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { GatePassStatusBadge } from './gate-pass-cells';

interface GatePassesTableProps {
  columns: ColumnDef<MasterTableFeatures, ColdStorageGatePass>[];
  data: ColdStorageGatePass[];
  onDisplayedRowCountChange?: (count: number) => void;
}

const STATUS_FILTER_OPTIONS = ['ACTIVE', 'NULL'] as const;

export function GatePassesTable({
  columns,
  data,
  onDisplayedRowCountChange,
}: GatePassesTableProps) {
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

  const facilityFilter =
    (table.getColumn('facility')?.getFilterValue() as string | undefined) ?? '';
  const statusFilter = (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'all';
  const visibleGatePasses = table.getRowModel().rows.map((row) => row.original);
  const quantityTotal = totalGatePassQuantity(visibleGatePasses);
  const displayedRowCount = visibleGatePasses.length;
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];

  React.useEffect(() => {
    onDisplayedRowCountChange?.(displayedRowCount);
  }, [displayedRowCount, onDisplayedRowCountChange]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Filter cold storage…"
            value={facilityFilter}
            onChange={(event) => table.getColumn('facility')?.setFilterValue(event.target.value)}
          />
        </InputGroup>
        <Select
          value={statusFilter}
          onValueChange={(value) =>
            table.getColumn('status')?.setFilterValue(value === 'all' ? undefined : value)
          }
        >
          <SelectTrigger size="default" className="h-9 w-full sm:h-8 sm:w-48">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_FILTER_OPTIONS.map((status) => (
              <SelectItem key={status} value={status}>
                {formatGatePassStatus(status === 'ACTIVE' ? 'ACTIVE' : null)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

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
          {visibleGatePasses.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {totalsHeaders.map((header, index) => {
                  let content: React.ReactNode = null;
                  if (index === 0) content = 'Total';
                  if (header.column.id === 'quantity') content = quantityTotal;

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
            const gatePass = row.original;

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{gatePass.facility.name}</ItemTitle>
                    <ItemDescription>
                      {formatGatePassDate(gatePass.gatePassDate) ?? '—'}
                    </ItemDescription>
                  </ItemContent>
                  <GatePassStatusBadge status={gatePass.status} />
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>
                    {gatePass.variety.name} · {gatePass.generation.name} · {gatePass.size.name}
                  </ItemDescription>
                  <ItemDescription>
                    Quantity: <span className="tabular-nums">{gatePass.quantity}</span>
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
      {visibleGatePasses.length > 0 ? (
        <div className="rounded-2xl border px-3.5 py-3 text-sm md:hidden">
          <span className="font-medium">Total</span>
          <span className="text-muted-foreground"> · {quantityTotal} bags</span>
        </div>
      ) : null}
    </div>
  );
}
