import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { PlusIcon, SearchIcon, SquarePenIcon, Trash2Icon } from 'lucide-react';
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
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';
import type { SeedContractsTableMeta } from '@/features/seed-contract/components/data-entries/columns';
import {
  ContractLinks,
  RequisitionDetails,
  RequisitionLine,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';

interface SeedContractsTableProps {
  columns: ColumnDef<MasterTableFeatures, SeedContract>[];
  data: SeedContract[];
  onDisplayedRowCountChange?: (count: number) => void;
  onEdit?: (contract: SeedContract) => void;
  onDelete?: (contract: SeedContract) => void;
  onAddDelivery?: (contract: SeedContract) => void;
  onEditDelivery?: (contract: SeedContract, requisition: SeedContractRequisition) => void;
  onDeleteDelivery?: (contract: SeedContract, requisition: SeedContractRequisition) => void;
}

function totalRequestedBags(contracts: SeedContract[]) {
  return contracts.reduce((total, contract) => total + (contract.requestedBags ?? 0), 0);
}

function totalRequestedAcres(contracts: SeedContract[]) {
  const cents = contracts.reduce((total, contract) => {
    if (contract.requestedAcres == null) return total;
    const value = Number(contract.requestedAcres);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);

  return (cents / 100).toFixed(2);
}

export function SeedContractsTable({
  columns,
  data,
  onDisplayedRowCountChange,
  onEdit,
  onDelete,
  onAddDelivery,
  onEditDelivery,
  onDeleteDelivery,
}: SeedContractsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    meta: {
      onEdit,
      onDelete,
      onAddDelivery,
      onEditDelivery,
      onDeleteDelivery,
    } satisfies SeedContractsTableMeta,
    state: {
      sorting,
      columnFilters,
    },
  });

  const farmerFilter = (table.getColumn('farmer')?.getFilterValue() as string | undefined) ?? '';
  const visibleContracts = table.getRowModel().rows.map((row) => row.original);
  const bagsTotal = totalRequestedBags(visibleContracts);
  const acresTotal = totalRequestedAcres(visibleContracts);
  const displayedRowCount = visibleContracts.reduce(
    (count, contract) => count + Math.max(contract.requisitions.length, 1),
    0,
  );
  const totalsHeaders = table.getHeaderGroups()[0]?.headers ?? [];
  const showRowActions = Boolean(onEdit || onDelete || onAddDelivery);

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
              table.getRowModel().rows.map((row) => {
                const contract = row.original;
                const requisitions =
                  contract.requisitions.length > 0 ? contract.requisitions : [null];

                return requisitions.map((requisition, index) => (
                  <TableRow key={requisition?.id ?? row.id}>
                    {row.getAllCells().map((cell) => {
                      const isRequisition = cell.column.id === 'requisitions';
                      if (!isRequisition && index > 0) return null;

                      return (
                        <TableCell
                          key={cell.id}
                          rowSpan={
                            !isRequisition && requisitions.length > 1
                              ? requisitions.length
                              : undefined
                          }
                          className={isRequisition ? 'whitespace-normal' : undefined}
                        >
                          {isRequisition ? (
                            <RequisitionLine
                              requisition={requisition}
                              onEdit={
                                onEditDelivery && requisition
                                  ? (line) => onEditDelivery(contract, line)
                                  : undefined
                              }
                              onDelete={
                                onDeleteDelivery && requisition
                                  ? (line) => onDeleteDelivery(contract, line)
                                  : undefined
                              }
                            />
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
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {visibleContracts.length > 0 ? (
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
            const contract = row.original;
            const quantity =
              contract.requestedBags != null
                ? `${contract.requestedBags} bags`
                : contract.requestedAcres != null
                  ? `${contract.requestedAcres} acres`
                  : null;
            const contractDate = formatContractDate(contract.contractDate);

            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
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
                  <div className="flex shrink-0 items-center gap-1">
                    <SeedContractStatusBadge status={contract.status} />
                    {showRowActions ? (
                      <>
                        {onAddDelivery ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11"
                            aria-label={`Schedule delivery for ${contract.farmer.name}`}
                            onClick={() => onAddDelivery(contract)}
                          >
                            <PlusIcon />
                          </Button>
                        ) : null}
                        {onEdit ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11"
                            aria-label={`Edit contract for ${contract.farmer.name}`}
                            onClick={() => onEdit(contract)}
                          >
                            <SquarePenIcon />
                          </Button>
                        ) : null}
                        {onDelete ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            aria-label={`Delete contract for ${contract.farmer.name}`}
                            onClick={() => onDelete(contract)}
                          >
                            <Trash2Icon />
                          </Button>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>{quantity ?? '—'}</ItemDescription>
                  <ItemDescription>{contractDate ?? '—'}</ItemDescription>
                  <RequisitionDetails
                    requisitions={contract.requisitions}
                    onEdit={onEditDelivery ? (line) => onEditDelivery(contract, line) : undefined}
                    onDelete={
                      onDeleteDelivery ? (line) => onDeleteDelivery(contract, line) : undefined
                    }
                  />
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
      {visibleContracts.length > 0 ? (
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
