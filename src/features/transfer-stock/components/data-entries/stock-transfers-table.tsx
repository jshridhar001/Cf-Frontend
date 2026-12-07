import { Link } from '@tanstack/react-router';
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
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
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
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { TransferLifecycleControls } from '@/features/transfer-stock/components/transfer-lifecycle-controls';
import { TransferStatusBadge } from '@/features/transfer-stock/components/transfer-status-badge';
import {
  filterStockTransfers,
  type TransferStatusFilter,
} from '@/features/transfer-stock/lib/filter';
import {
  formatStockTransferStatus,
  formatTransferDate,
  isStockTransferStatus,
  STOCK_TRANSFER_STATUSES,
  type StockTransfer,
  totalTransferBags,
} from '@/features/transfer-stock/types';

interface StockTransfersTableProps {
  columns: ColumnDef<MasterTableFeatures, StockTransfer>[];
  data: StockTransfer[];
  onDisplayedRowCountChange?: (count: number) => void;
}

export function StockTransfersTable({
  columns,
  data,
  onDisplayedRowCountChange,
}: StockTransfersTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: 'transferDate', desc: true },
  ]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [search, setSearch] = React.useState('');

  const statusFilterValue =
    (columnFilters.find((filter) => filter.id === 'status')?.value as string | undefined) ??
    'all';
  const statusFilter: TransferStatusFilter =
    statusFilterValue === 'all' || isStockTransferStatus(statusFilterValue)
      ? statusFilterValue
      : 'all';

  const filteredData = React.useMemo(
    () => filterStockTransfers(data, search, statusFilter),
    [data, search, statusFilter],
  );

  const table = useTable({
    features: masterTableFeatures,
    data: filteredData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  });

  const displayedRowCount = table.getRowModel().rows.length;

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
            placeholder="Search farmer, truck, destination…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search transfers"
          />
        </InputGroup>
        <Select
          value={statusFilterValue}
          onValueChange={(value) =>
            setColumnFilters(value === 'all' ? [] : [{ id: 'status', value }])
          }
        >
          <SelectTrigger size="default" className="h-9 w-full sm:h-8 sm:w-48">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STOCK_TRANSFER_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {formatStockTransferStatus(status)}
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
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => {
            const transfer = row.original;
            return (
              <Item key={transfer.id} variant="outline" size="sm">
                <ItemContent>
                  <ItemTitle>
                    <Link
                      to="/transfer_stock/$id"
                      params={{ id: transfer.id }}
                      className="hover:underline"
                    >
                      {transfer.fromFarmer.name} → {transfer.toFarmer.name}
                    </Link>
                  </ItemTitle>
                  <ItemDescription>
                    {transfer.truckNumber} · {transfer.toLocation} · {totalTransferBags(transfer)}{' '}
                    bags · {formatTransferDate(transfer.transferDate ?? transfer.createdAt)}
                  </ItemDescription>
                  <div className="pt-1">
                    <TransferStatusBadge status={transfer.status} />
                  </div>
                </ItemContent>
                <ItemActions>
                  <TransferLifecycleControls transfer={transfer} variant="menu" />
                </ItemActions>
              </Item>
            );
          })
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No results.
          </div>
        )}
      </ItemGroup>
    </div>
  );
}
