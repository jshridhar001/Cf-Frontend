import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { BanIcon, PackageCheck, SearchIcon } from 'lucide-react';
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
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  LINE_COLUMN_IDS,
  lotColumnAlign,
  QUANTITY_COLUMN_IDS,
  type SeedDispatchesTableMeta,
  STOP_COLUMN_IDS,
} from '@/features/seed-dispatch/components/data-entries/columns';
import {
  LotFarmer,
  LotQuantity,
  LotText,
  lotBagQuantity,
  lotColdStorage,
  lotContractAcres,
  lotContractBags,
  lotGeneration,
  lotRequestedAcres,
  lotRequestedBags,
  lotSize,
  lotStation,
  lotVariety,
  SeedDispatchStatusBadge,
  SeedDispatchStopStatusBadge,
} from '@/features/seed-dispatch/components/data-entries/dispatch-cells';
import { canReceiveLot } from '@/features/seed-dispatch/lib/can-receive-lot';
import { formatDispatchStatus } from '@/features/seed-dispatch/lib/format-seed-dispatch';
import {
  SEED_DISPATCH_STATUSES,
  type SeedDispatch,
  type SeedDispatchSizeLine,
  type SeedDispatchStop,
} from '@/features/seed-dispatch/types';
import { cn } from '@/lib/utils';

type DispatchLine = {
  stop: SeedDispatchStop | null;
  line: SeedDispatchSizeLine | null;
  lineIndex: number;
  lineCount: number;
};

type LotTotals = {
  contractedBags: number | null;
  contractedAcres: string | null;
  requestedBags: number | null;
  requestedAcres: string | null;
  quantity: number;
};

function addAcres(currentCents: number | null, value: string | null) {
  if (value == null) return currentCents;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return currentCents;
  return (currentCents ?? 0) + Math.round(parsed * 100);
}

function lotTotals(dispatches: SeedDispatch[]): LotTotals {
  let contractedBags: number | null = null;
  let contractedAcresCents: number | null = null;
  let requestedBags: number | null = null;
  let requestedAcresCents: number | null = null;
  let quantity = 0;

  for (const dispatch of dispatches) {
    for (const stop of dispatch.dispatchRequisitions) {
      if (stop.contract.requestedBags != null) {
        contractedBags = (contractedBags ?? 0) + stop.contract.requestedBags;
      }
      contractedAcresCents = addAcres(contractedAcresCents, stop.contract.requestedAcres);
      if (stop.requisition?.bags != null) {
        requestedBags = (requestedBags ?? 0) + stop.requisition.bags;
      }
      requestedAcresCents = addAcres(requestedAcresCents, stop.requisition?.acres ?? null);
      for (const line of stop.sizeLines) {
        quantity += line.bagQuantity;
      }
    }
  }

  return {
    contractedBags,
    contractedAcres: contractedAcresCents == null ? null : (contractedAcresCents / 100).toFixed(2),
    requestedBags,
    requestedAcres: requestedAcresCents == null ? null : (requestedAcresCents / 100).toFixed(2),
    quantity,
  };
}

function footerQuantity(value: number | string | null) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  return <span className="tabular-nums">{value}</span>;
}

function dispatchLines(stops: Array<SeedDispatchStop | null>): DispatchLine[] {
  return stops.flatMap((stop) => {
    const sizeLines = stop && stop.sizeLines.length > 0 ? stop.sizeLines : [null];
    return sizeLines.map((line, lineIndex) => ({
      stop,
      line,
      lineIndex,
      lineCount: sizeLines.length,
    }));
  });
}

interface SeedDispatchesTableProps {
  columns: ColumnDef<MasterTableFeatures, SeedDispatch>[];
  data: SeedDispatch[];
  onDisplayedRowCountChange?: (count: number) => void;
  enableLotReceive?: boolean;
  onReceiveLot?: (stop: SeedDispatchStop, dispatch: SeedDispatch) => void;
  onNullify?: (dispatch: SeedDispatch) => void;
}

function ReceiveLotButton({ className, onClick }: { className?: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn(
        'border-primary/20 bg-primary/5 text-primary shadow-none hover:border-primary/30 hover:bg-primary/10 hover:text-primary',
        className,
      )}
      onClick={onClick}
    >
      <PackageCheck data-icon="inline-start" />
      Receive
    </Button>
  );
}

function LotReceiveStatus({
  stop,
  dispatch,
  enableLotReceive,
  onReceiveLot,
}: {
  stop: SeedDispatchStop | null;
  dispatch: SeedDispatch;
  enableLotReceive?: boolean;
  onReceiveLot?: (stop: SeedDispatchStop, dispatch: SeedDispatch) => void;
}) {
  if (!stop) return <LotText value={null} />;

  return (
    <div className="flex flex-col items-start gap-1.5">
      <SeedDispatchStopStatusBadge status={stop.status} />
      {enableLotReceive && canReceiveLot(stop, dispatch.status) && onReceiveLot ? (
        <ReceiveLotButton onClick={() => onReceiveLot(stop, dispatch)} />
      ) : null}
    </div>
  );
}

export function SeedDispatchesTable({
  columns,
  data,
  onDisplayedRowCountChange,
  enableLotReceive = false,
  onReceiveLot,
  onNullify,
}: SeedDispatchesTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    meta: {
      onNullify,
    } satisfies SeedDispatchesTableMeta,
    state: {
      sorting,
      columnFilters,
    },
  });

  const searchFilter = (table.getColumn('farmer')?.getFilterValue() as string | undefined) ?? '';
  const statusFilter = (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'all';
  const visibleDispatches = table.getRowModel().rows.map((row) => row.original);
  const totals = lotTotals(visibleDispatches);
  const displayedRowCount = visibleDispatches.reduce((count, dispatch) => {
    const stops = dispatch.dispatchRequisitions.length > 0 ? dispatch.dispatchRequisitions : [null];
    return count + dispatchLines(stops).length;
  }, 0);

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
            placeholder="Filter farmers or truck number…"
            value={searchFilter}
            onChange={(event) => table.getColumn('farmer')?.setFilterValue(event.target.value)}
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
            {SEED_DISPATCH_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {formatDispatchStatus(status)}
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
                  if (header.rowSpan === 0) return null;

                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const isGroup = header.subHeaders.length > 0;
                  const align = lotColumnAlign(header.column.id);

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      rowSpan={header.rowSpan}
                      className={
                        isGroup
                          ? 'h-auto border-b border-border px-5 py-3.5 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase'
                          : align === 'right'
                            ? 'h-auto px-5 py-3.5 text-right font-semibold'
                            : 'h-auto px-5 py-3.5 font-semibold'
                      }
                      aria-sort={canSort ? ariaSortValue(sorted) : undefined}
                    >
                      <MasterTableSortHeader
                        canSort={canSort}
                        sorted={sorted}
                        onToggle={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                      </MasterTableSortHeader>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => {
                const stops =
                  row.original.dispatchRequisitions.length > 0
                    ? row.original.dispatchRequisitions
                    : [null];

                const lines = dispatchLines(stops);

                return lines.map((entry, index) => (
                  <TableRow
                    key={entry.line?.id ?? `${entry.stop?.id ?? row.id}-${entry.lineIndex}`}
                  >
                    {row.getAllCells().map((cell) => {
                      const columnId = cell.column.id;
                      const isStopColumn = STOP_COLUMN_IDS.has(columnId);
                      const isLineColumn = LINE_COLUMN_IDS.has(columnId);
                      if (!isStopColumn && !isLineColumn && index > 0) return null;
                      if (isStopColumn && entry.lineIndex > 0) return null;

                      const alignRight = QUANTITY_COLUMN_IDS.has(columnId);

                      return (
                        <TableCell
                          key={cell.id}
                          rowSpan={
                            !isStopColumn && !isLineColumn && lines.length > 1
                              ? lines.length
                              : isStopColumn && entry.lineCount > 1
                                ? entry.lineCount
                                : undefined
                          }
                          className={
                            columnId === 'farmer'
                              ? 'min-w-48 px-5 py-4 whitespace-normal align-top'
                              : alignRight
                                ? 'px-5 py-4 whitespace-normal text-right align-top'
                                : 'px-5 py-4 whitespace-normal align-top'
                          }
                        >
                          {columnId === 'farmer' ? (
                            <LotFarmer stop={entry.stop} />
                          ) : columnId === 'stopStatus' ? (
                            <LotReceiveStatus
                              stop={entry.stop}
                              dispatch={row.original}
                              enableLotReceive={enableLotReceive}
                              onReceiveLot={onReceiveLot}
                            />
                          ) : columnId === 'station' ? (
                            <LotText value={lotStation(entry.stop)} />
                          ) : columnId === 'contractBags' ? (
                            <LotQuantity value={lotContractBags(entry.stop)} />
                          ) : columnId === 'contractAcres' ? (
                            <LotQuantity value={lotContractAcres(entry.stop)} />
                          ) : columnId === 'requestedBags' ? (
                            <LotQuantity value={lotRequestedBags(entry.stop)} />
                          ) : columnId === 'requestedAcres' ? (
                            <LotQuantity value={lotRequestedAcres(entry.stop)} />
                          ) : columnId === 'dispatchedVariety' ? (
                            <LotText value={lotVariety(entry.stop)} />
                          ) : columnId === 'dispatchedSize' ? (
                            <LotText value={lotSize(entry.line)} />
                          ) : columnId === 'dispatchedGeneration' ? (
                            <LotText value={lotGeneration(entry.line)} />
                          ) : columnId === 'dispatchedQuantity' ? (
                            <LotQuantity value={lotBagQuantity(entry.line)} />
                          ) : columnId === 'fromColdStorage' ? (
                            <LotText value={lotColdStorage(entry.line)} />
                          ) : (
                            <table.FlexRender cell={cell} />
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ));
              })
            ) : (
              <TableRow>
                <TableCell colSpan={table.getAllLeafColumns().length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {visibleDispatches.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                {table.getAllLeafColumns().map((column, index) => (
                  <TableCell
                    key={column.id}
                    className={
                      QUANTITY_COLUMN_IDS.has(column.id) ? 'text-right font-medium' : 'font-medium'
                    }
                  >
                    {column.id === 'contractBags' ? (
                      footerQuantity(totals.contractedBags)
                    ) : column.id === 'contractAcres' ? (
                      footerQuantity(totals.contractedAcres)
                    ) : column.id === 'requestedBags' ? (
                      footerQuantity(totals.requestedBags)
                    ) : column.id === 'requestedAcres' ? (
                      footerQuantity(totals.requestedAcres)
                    ) : column.id === 'dispatchedQuantity' ? (
                      <span className="tabular-nums">{totals.quantity}</span>
                    ) : index === 0 ? (
                      'Total'
                    ) : null}
                  </TableCell>
                ))}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {table.getRowModel().rows.length
          ? table.getRowModel().rows.map((row) => {
              const dispatch = row.original;
              const stops =
                dispatch.dispatchRequisitions.length > 0 ? dispatch.dispatchRequisitions : [null];
              const details = [
                ['Truck number', dispatch.truckNumber],
                ['Driver mobile', dispatch.driverMobile],
                ['Gate pass', dispatch.manualGatePassNumber],
                ['Net weight', dispatch.netWeight],
                ['system_entry_date', formatContractDate(dispatch.createdAt)],
              ] as const;

              return (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader className="gap-3">
                    <ItemContent className="min-w-0">
                      <ItemTitle>{dispatch.toLocation}</ItemTitle>
                      <ItemDescription>
                        {formatContractDate(dispatch.dispatchDate) ?? '—'}
                      </ItemDescription>
                    </ItemContent>
                    <div className="flex shrink-0 items-center gap-1">
                      <SeedDispatchStatusBadge status={dispatch.status} />
                      {onNullify && dispatch.status !== 'NULL' ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Mark dispatch ${dispatch.truckNumber} as null`}
                          onClick={() => onNullify(dispatch)}
                        >
                          <BanIcon />
                        </Button>
                      ) : null}
                    </div>
                  </ItemHeader>
                  <ItemContent>
                    {details.map(([label, value]) =>
                      value ? (
                        <ItemDescription key={label}>
                          {label}: {value}
                        </ItemDescription>
                      ) : null,
                    )}
                    {stops.map((stop) => (
                      <div
                        key={stop?.id ?? dispatch.id}
                        className="flex flex-col gap-2 border-t border-border pt-2 first:border-t-0 first:pt-0"
                      >
                        <LotFarmer stop={stop} />
                        <div className="flex flex-col gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Status</span>
                            {stop ? (
                              <SeedDispatchStopStatusBadge status={stop.status} />
                            ) : (
                              <LotText value={null} />
                            )}
                          </div>
                          {enableLotReceive &&
                          stop &&
                          canReceiveLot(stop, dispatch.status) &&
                          onReceiveLot ? (
                            <ReceiveLotButton
                              className="min-h-11 w-fit"
                              onClick={() => onReceiveLot(stop, dispatch)}
                            />
                          ) : null}
                        </div>
                        <div className="text-sm">
                          <span className="text-muted-foreground">Station: </span>
                          <LotText value={lotStation(stop)} />
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-muted-foreground">Contract bags</span>
                            <LotQuantity value={lotContractBags(stop)} />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-muted-foreground">Contract acres qty</span>
                            <LotQuantity value={lotContractAcres(stop)} />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-muted-foreground">Requested bags</span>
                            <LotQuantity value={lotRequestedBags(stop)} />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-muted-foreground">Requested acres</span>
                            <LotQuantity value={lotRequestedAcres(stop)} />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Variety dispatched: </span>
                            <LotText value={lotVariety(stop)} />
                          </div>
                          {(stop && stop.sizeLines.length > 0 ? stop.sizeLines : [null]).map(
                            (line, lineIndex) => (
                              <div
                                key={line?.id ?? `${stop?.id ?? dispatch.id}-${lineIndex}`}
                                className="grid grid-cols-2 gap-x-3 gap-y-1"
                              >
                                <span>
                                  <span className="text-muted-foreground">Seed size: </span>
                                  <LotText value={lotSize(line)} />
                                </span>
                                <span>
                                  <span className="text-muted-foreground">Generation: </span>
                                  <LotText value={lotGeneration(line)} />
                                </span>
                                <span>
                                  <span className="text-muted-foreground">Quantity: </span>
                                  <LotQuantity value={lotBagQuantity(line)} />
                                </span>
                                <span>
                                  <span className="text-muted-foreground">from_cold_storage: </span>
                                  <LotText value={lotColdStorage(line)} />
                                </span>
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    ))}
                  </ItemContent>
                </Item>
              );
            })
          : null}
        {visibleDispatches.length > 0 ? (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader>
              <ItemTitle>Total</ItemTitle>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>Contract bags: {totals.contractedBags ?? '—'}</ItemDescription>
              <ItemDescription>Contract acres qty: {totals.contractedAcres ?? '—'}</ItemDescription>
              <ItemDescription>Requested bags: {totals.requestedBags ?? '—'}</ItemDescription>
              <ItemDescription>Requested acres: {totals.requestedAcres ?? '—'}</ItemDescription>
              <ItemDescription>
                Quantity: <span className="tabular-nums">{totals.quantity}</span>
              </ItemDescription>
            </ItemContent>
          </Item>
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No results.
          </div>
        )}
      </ItemGroup>
    </div>
  );
}
