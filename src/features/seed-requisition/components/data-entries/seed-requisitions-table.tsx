import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { CheckIcon, PlusIcon, SearchIcon, SquarePenIcon, Trash2Icon, XIcon } from 'lucide-react';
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
import {
  formatContractDate,
  formatSeedContractStatus,
} from '@/features/seed-contract/lib/format-seed-contract';
import { SEED_CONTRACT_STATUSES } from '@/features/seed-contract/types';
import type { SeedRequisitionsTableMeta } from '@/features/seed-requisition/components/data-entries/columns';
import {
  RequestStatusBadge,
  RequisitionRemarks,
} from '@/features/seed-requisition/components/data-entries/requisition-cells';
import {
  type ContractRequestRow,
  NOT_REQUESTED_STATUS,
  requestRowStatus,
  sumRequestRowAcres,
  sumRequestRowBags,
} from '@/features/seed-requisition/lib/contract-request-rows';
import { formatRequisitionDecision } from '@/features/seed-requisition/lib/format-seed-requisition';
import type { ContractRemainder } from '@/features/seed-requisition/lib/requisition-quantity';

interface SeedRequisitionsTableProps {
  columns: ColumnDef<MasterTableFeatures, ContractRequestRow>[];
  data: ContractRequestRow[];
  remainders: Map<string, ContractRemainder>;
  onDisplayedRowCountChange?: (count: number) => void;
  onAddDelivery?: (row: ContractRequestRow) => void;
  onEditDelivery?: (row: ContractRequestRow) => void;
  onDeleteDelivery?: (row: ContractRequestRow) => void;
  onApproveDelivery?: (row: ContractRequestRow) => void;
  onRejectDelivery?: (row: ContractRequestRow) => void;
}

export function SeedRequisitionsTable({
  columns,
  data,
  remainders,
  onDisplayedRowCountChange,
  onAddDelivery,
  onEditDelivery,
  onDeleteDelivery,
  onApproveDelivery,
  onRejectDelivery,
}: SeedRequisitionsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    meta: {
      onAddDelivery,
      onEditDelivery,
      onDeleteDelivery,
      onApproveDelivery,
      onRejectDelivery,
    } satisfies SeedRequisitionsTableMeta,
    state: {
      sorting,
      columnFilters,
    },
  });

  const farmerFilter = (table.getColumn('farmer')?.getFilterValue() as string | undefined) ?? '';
  const statusFilter = (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'all';
  const visibleRows = table.getRowModel().rows.map((row) => row.original);
  const bagsTotal = sumRequestRowBags(visibleRows);
  const acresTotal = sumRequestRowAcres(visibleRows);
  const displayedRowCount = visibleRows.length;
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const showRowActions = Boolean(
    onAddDelivery || onEditDelivery || onDeleteDelivery || onApproveDelivery || onRejectDelivery,
  );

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
            placeholder="Filter farmers…"
            value={farmerFilter}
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
            <SelectItem value={NOT_REQUESTED_STATUS}>Not requested</SelectItem>
            {SEED_CONTRACT_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {formatSeedContractStatus(status)}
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
                    <TableCell
                      key={cell.id}
                      className={
                        cell.column.id === 'remarks' ? 'min-w-56 whitespace-normal' : undefined
                      }
                    >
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
            const requestRow = row.original;
            const { contract, requisition } = requestRow;
            const { farmer, variety } = contract;
            const remainder = remainders.get(contract.id);
            const isPending = requisition?.status === 'PENDING';
            const details = [
              ['Contract bags', contract.requestedBags],
              ['Contract acres qty', contract.requestedAcres],
              ['Requested bags', requisition?.bags],
              ['Requested acres', requisition?.acres],
              ['Requested delivery date', formatContractDate(requisition?.deliveryDate ?? null)],
              ['system_entry_date', formatContractDate(requisition?.createdAt ?? null)],
              ['Remaining bags', remainder?.bags],
              ['Remaining acres', remainder?.acres],
              ['Decision', requisition ? formatRequisitionDecision(requisition) : null],
            ] as const;

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{farmer.name}</ItemTitle>
                    <ItemDescription>
                      {[farmer.station.name, farmer.family?.name, variety.name]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                  </ItemContent>
                  <div className="flex shrink-0 items-center gap-1">
                    <RequestStatusBadge status={requestRowStatus(requestRow)} />
                    {showRowActions ? (
                      <>
                        {onAddDelivery ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11"
                            aria-label={`Schedule delivery for ${farmer.name}`}
                            onClick={() => onAddDelivery(requestRow)}
                          >
                            <PlusIcon />
                          </Button>
                        ) : null}
                        {onEditDelivery && requisition ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11"
                            aria-label="Edit delivery"
                            onClick={() => onEditDelivery(requestRow)}
                          >
                            <SquarePenIcon />
                          </Button>
                        ) : null}
                        {onApproveDelivery && isPending ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11"
                            aria-label="Approve delivery"
                            onClick={() => onApproveDelivery(requestRow)}
                          >
                            <CheckIcon />
                          </Button>
                        ) : null}
                        {onRejectDelivery && isPending ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label="Reject delivery"
                            onClick={() => onRejectDelivery(requestRow)}
                          >
                            <XIcon />
                          </Button>
                        ) : null}
                        {onDeleteDelivery && requisition ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label="Delete delivery"
                            onClick={() => onDeleteDelivery(requestRow)}
                          >
                            <Trash2Icon />
                          </Button>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                </ItemHeader>
                <ItemContent>
                  {details.map(([label, value]) =>
                    value != null && value !== '' ? (
                      <ItemDescription key={label}>
                        {label}: {value}
                      </ItemDescription>
                    ) : null,
                  )}
                  <RequisitionRemarks
                    contractRemarks={contract.remarks}
                    rejectionRemarks={requisition?.rejectionRemarks ?? null}
                  />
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
            · {acresTotal} acres · {bagsTotal} bags
          </span>
        </div>
      ) : null}
    </div>
  );
}
