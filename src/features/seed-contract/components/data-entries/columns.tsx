import { createColumnHelper } from '@tanstack/react-table';
import { PlusIcon, SquarePenIcon, Trash2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import {
  ContractLinks,
  RequisitionDetails,
  SeedContractStatusBadge,
} from '@/features/seed-contract/components/data-entries/contract-cells';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';

const columnHelper = createColumnHelper<MasterTableFeatures, SeedContract>();

export type SeedContractsTableMeta = {
  onEdit?: (contract: SeedContract) => void;
  onDelete?: (contract: SeedContract) => void;
  onAddDelivery?: (contract: SeedContract) => void;
  onEditDelivery?: (contract: SeedContract, requisition: SeedContractRequisition) => void;
  onDeleteDelivery?: (contract: SeedContract, requisition: SeedContractRequisition) => void;
};

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export function createSeedContractColumns(options?: { withActions?: boolean }) {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      cell: ({ row }) => row.original.farmer.family?.name ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      filterFn: 'includesString',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
    }),
    columnHelper.accessor((row) => row.requestedAcres ?? '', {
      id: 'acres',
      header: 'Acres',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.requestedAcres ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor((row) => row.requestedBags ?? '', {
      id: 'bags',
      header: 'Bags',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.requestedBags ?? emptyValue()}</span>
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      sortFn: 'text',
      cell: ({ row }) => <SeedContractStatusBadge status={row.original.status} />,
    }),
    columnHelper.accessor('contractDate', {
      header: 'Contract date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatContractDate(row.original.contractDate) ?? emptyValue()}
        </span>
      ),
    }),
    columnHelper.accessor((row) => row.requisitions.length, {
      id: 'requisitions',
      header: 'Requisitions',
      sortFn: 'alphanumeric',
      cell: ({ row, table }) => {
        const meta = table.options.meta as SeedContractsTableMeta | undefined;
        const contract = row.original;
        return (
          <RequisitionDetails
            requisitions={contract.requisitions}
            onEdit={
              meta?.onEditDelivery
                ? (requisition) => meta.onEditDelivery?.(contract, requisition)
                : undefined
            }
            onDelete={
              meta?.onDeleteDelivery
                ? (requisition) => meta.onDeleteDelivery?.(contract, requisition)
                : undefined
            }
          />
        );
      },
    }),
    columnHelper.display({
      id: 'contract',
      header: 'Contract',
      cell: ({ row }) => <ContractLinks contract={row.original} />,
      enableSorting: false,
    }),
    ...(options?.withActions
      ? [
          columnHelper.display({
            id: 'actions',
            header: () => <div className="text-right">Actions</div>,
            cell: ({ row, table }) => {
              const meta = table.options.meta as SeedContractsTableMeta | undefined;
              if (!meta?.onEdit && !meta?.onDelete && !meta?.onAddDelivery) return null;

              return (
                <div className="flex items-center justify-end gap-1">
                  {meta.onAddDelivery ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
                      aria-label={`Schedule delivery for ${row.original.farmer.name}`}
                      onClick={() => meta.onAddDelivery?.(row.original)}
                    >
                      <PlusIcon />
                    </Button>
                  ) : null}
                  {meta.onEdit ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 md:min-h-8 md:min-w-8"
                      aria-label={`Edit contract for ${row.original.farmer.name}`}
                      onClick={() => meta.onEdit?.(row.original)}
                    >
                      <SquarePenIcon />
                    </Button>
                  ) : null}
                  {meta.onDelete ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive md:min-h-8 md:min-w-8"
                      aria-label={`Delete contract for ${row.original.farmer.name}`}
                      onClick={() => meta.onDelete?.(row.original)}
                    >
                      <Trash2Icon />
                    </Button>
                  ) : null}
                </div>
              );
            },
            enableSorting: false,
          }),
        ]
      : []),
  ]);
}

/** Read-only columns for shared consumers (e.g. farmer profile). */
export const columns = createSeedContractColumns();
