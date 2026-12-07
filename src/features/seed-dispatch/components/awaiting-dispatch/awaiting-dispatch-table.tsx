import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { SearchIcon } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  type AwaitingDeliveryLot,
  awaitingQuantityLabel,
  formatAwaitingQuantity,
  matchesAwaitingSearch,
  partitionDeliveryLots,
} from '@/features/seed-dispatch/lib/awaiting-lots';

type LotScope = 'active' | 'fulfilled';

interface AwaitingDispatchTableProps {
  columns: ColumnDef<MasterTableFeatures, AwaitingDeliveryLot>[];
  data: AwaitingDeliveryLot[];
  onDisplayedRowCountChange?: (count: number) => void;
}

export function AwaitingDispatchTable({
  columns,
  data,
  onDisplayedRowCountChange,
}: AwaitingDispatchTableProps) {
  const [scope, setScope] = React.useState<LotScope>('active');
  const [search, setSearch] = React.useState('');
  const [sorting, setSorting] = React.useState<SortingState>([{ id: 'deliveryDate', desc: false }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const scopedLots = React.useMemo(() => {
    const { active, fulfilled } = partitionDeliveryLots(data);
    return scope === 'active' ? active : fulfilled;
  }, [data, scope]);

  const filteredLots = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return scopedLots;
    return scopedLots.filter((lot) => matchesAwaitingSearch(lot, query));
  }, [scopedLots, search]);

  const table = useTable({
    features: masterTableFeatures,
    data: filteredLots,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
    },
  });

  const displayedRowCount = table.getRowModel().rows.length;
  const { active, fulfilled } = React.useMemo(() => partitionDeliveryLots(data), [data]);

  React.useEffect(() => {
    onDisplayedRowCountChange?.(displayedRowCount);
  }, [displayedRowCount, onDisplayedRowCountChange]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <Tabs value={scope} onValueChange={(value) => setScope(value as LotScope)}>
          <TabsList>
            <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
            <TabsTrigger value="fulfilled">Fulfilled ({fulfilled.length})</TabsTrigger>
          </TabsList>
        </Tabs>
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Filter farmers…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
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
            const lot = row.original;
            const deliveryDate = formatContractDate(lot.deliveryDate);
            const remainingLabel =
              lot.remainingQuantity <= 0
                ? 'Fulfilled'
                : awaitingQuantityLabel(lot, lot.remainingQuantity);

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{lot.farmerName}</ItemTitle>
                    <ItemDescription>
                      {[lot.stationName, lot.varietyName].filter(Boolean).join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                  <Badge variant="outline" className="bg-background font-normal">
                    {lot.isAcresBased ? 'Acres' : 'Bags'}
                  </Badge>
                </ItemHeader>
                <ItemContent className="gap-2">
                  <ItemDescription>Delivery: {deliveryDate ?? '—'}</ItemDescription>
                  <ItemDescription>
                    Approved:{' '}
                    {lot.isAcresBased
                      ? formatAwaitingQuantity(lot.approvedQuantity)
                      : formatAwaitingQuantity(lot.approvedQuantity, 0)}
                  </ItemDescription>
                  <ItemDescription>
                    Dispatched: {awaitingQuantityLabel(lot, lot.dispatchedQuantity)}
                  </ItemDescription>
                  <ItemDescription>Remaining: {remainingLabel}</ItemDescription>
                  <div className="flex max-w-56 flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="tabular-nums">{lot.fulfillmentPercent}%</span>
                      <span className="text-xs text-muted-foreground">
                        {lot.fulfillmentPercent >= 100
                          ? 'Fulfilled'
                          : lot.fulfillmentPercent > 0
                            ? 'Partial'
                            : 'Not started'}
                      </span>
                    </div>
                    <Progress
                      value={lot.fulfillmentPercent}
                      className="h-1.5"
                      aria-label={`${lot.fulfillmentPercent}% fulfilled`}
                    />
                  </div>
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
    </div>
  );
}
