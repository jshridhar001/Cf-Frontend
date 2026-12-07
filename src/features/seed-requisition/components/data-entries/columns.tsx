import { createColumnHelper } from '@tanstack/react-table';
import { CheckIcon, PlusIcon, SquarePenIcon, Trash2Icon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  RequestStatusBadge,
  RequisitionRemarks,
} from '@/features/seed-requisition/components/data-entries/requisition-cells';
import {
  type ContractRequestRow,
  requestRowStatus,
} from '@/features/seed-requisition/lib/contract-request-rows';
import { formatRequisitionDecision } from '@/features/seed-requisition/lib/format-seed-requisition';
import type { ContractRemainder } from '@/features/seed-requisition/lib/requisition-quantity';

const columnHelper = createColumnHelper<MasterTableFeatures, ContractRequestRow>();

export type SeedRequisitionsTableMeta = {
  onAddDelivery?: (row: ContractRequestRow) => void;
  onEditDelivery?: (row: ContractRequestRow) => void;
  onDeleteDelivery?: (row: ContractRequestRow) => void;
  onApproveDelivery?: (row: ContractRequestRow) => void;
  onRejectDelivery?: (row: ContractRequestRow) => void;
};

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function dateCell(value: string | null | undefined) {
  const formatted = formatContractDate(value ?? null);
  return formatted ? (
    <span className="text-sm text-muted-foreground">{formatted}</span>
  ) : (
    emptyValue()
  );
}

export function createSeedRequisitionColumns(
  remainders: Map<string, ContractRemainder>,
  options?: { withActions?: boolean },
) {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.contract.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      cell: ({ row }) => row.original.contract.farmer.family?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.contract.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      filterFn: 'includesString',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.contract.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.contract.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.contract.requestedBags ?? '', {
      id: 'contractBags',
      header: 'Contract bags',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.contract.requestedBags ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor((row) => row.contract.requestedAcres ?? '', {
      id: 'contractAcres',
      header: 'Contract acres qty',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.contract.requestedAcres ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor((row) => row.requisition?.bags ?? '', {
      id: 'bags',
      header: 'Requested bags',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.requisition?.bags ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor((row) => row.requisition?.acres ?? '', {
      id: 'acres',
      header: 'Requested acres',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.requisition?.acres ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor((row) => row.requisition?.deliveryDate ?? '', {
      id: 'deliveryDate',
      header: 'Requested delivery date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => dateCell(row.original.requisition?.deliveryDate),
    }),
    columnHelper.accessor((row) => row.requisition?.createdAt ?? '', {
      id: 'createdAt',
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => dateCell(row.original.requisition?.createdAt),
    }),
    columnHelper.accessor((row) => remainders.get(row.contract.id)?.bags ?? '', {
      id: 'remainingBags',
      header: 'Remaining bags',
      sortFn: 'alphanumeric',
      cell: ({ row }) => {
        const bags = remainders.get(row.original.contract.id)?.bags;
        return <span className="tabular-nums">{bags ?? emptyValue()}</span>;
      },
    }),
    columnHelper.accessor((row) => remainders.get(row.contract.id)?.acres ?? '', {
      id: 'remainingAcres',
      header: 'Remaining acres',
      sortFn: 'alphanumeric',
      cell: ({ row }) => {
        const acres = remainders.get(row.original.contract.id)?.acres;
        return <span className="tabular-nums">{acres ?? emptyValue()}</span>;
      },
    }),
    columnHelper.accessor((row) => requestRowStatus(row), {
      id: 'status',
      header: 'Status',
      sortFn: 'text',
      filterFn: 'includesString',
      cell: ({ row }) => <RequestStatusBadge status={requestRowStatus(row.original)} />,
    }),
    columnHelper.accessor(
      (row) => row.requisition?.approvedAt ?? row.requisition?.rejectedAt ?? '',
      {
        id: 'decision',
        header: 'Decision',
        sortFn: 'alphanumeric',
        cell: ({ row }) => {
          const { requisition } = row.original;
          const decision = requisition ? formatRequisitionDecision(requisition) : null;
          return decision ? (
            <span className="text-sm text-muted-foreground">{decision}</span>
          ) : (
            emptyValue()
          );
        },
      },
    ),
    columnHelper.display({
      id: 'remarks',
      header: 'Remarks',
      enableSorting: false,
      cell: ({ row }) => (
        <RequisitionRemarks
          contractRemarks={row.original.contract.remarks}
          rejectionRemarks={row.original.requisition?.rejectionRemarks ?? null}
        />
      ),
    }),
    ...(options?.withActions
      ? [
          columnHelper.display({
            id: 'actions',
            header: () => <div className="text-right">Actions</div>,
            enableSorting: false,
            cell: ({ row, table }) => {
              const meta = table.options.meta as SeedRequisitionsTableMeta | undefined;
              const requestRow = row.original;
              const status = requestRow.requisition?.status;
              const isPending = status === 'PENDING';

              return (
                <div className="flex items-center justify-end gap-1">
                  {meta?.onAddDelivery ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
                      aria-label={`Schedule delivery for ${requestRow.contract.farmer.name}`}
                      onClick={() => meta.onAddDelivery?.(requestRow)}
                    >
                      <PlusIcon />
                    </Button>
                  ) : null}
                  {meta?.onEditDelivery && requestRow.requisition ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
                      aria-label="Edit delivery"
                      onClick={() => meta.onEditDelivery?.(requestRow)}
                    >
                      <SquarePenIcon />
                    </Button>
                  ) : null}
                  {meta?.onApproveDelivery && isPending ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
                      aria-label="Approve delivery"
                      onClick={() => meta.onApproveDelivery?.(requestRow)}
                    >
                      <CheckIcon />
                    </Button>
                  ) : null}
                  {meta?.onRejectDelivery && isPending ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive md:min-h-8 md:min-w-8"
                      aria-label="Reject delivery"
                      onClick={() => meta.onRejectDelivery?.(requestRow)}
                    >
                      <XIcon />
                    </Button>
                  ) : null}
                  {meta?.onDeleteDelivery && requestRow.requisition ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive md:min-h-8 md:min-w-8"
                      aria-label="Delete delivery"
                      onClick={() => meta.onDeleteDelivery?.(requestRow)}
                    >
                      <Trash2Icon />
                    </Button>
                  ) : null}
                </div>
              );
            },
          }),
        ]
      : []),
  ]);
}
