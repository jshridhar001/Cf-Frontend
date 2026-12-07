import { PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { createSeedContractColumns } from '@/features/seed-contract/components/data-entries/columns';
import { DeleteSeedContractDialog } from '@/features/seed-contract/components/data-entries/delete-seed-contract-dialog';
import { SeedContractDrawer } from '@/features/seed-contract/components/data-entries/seed-contract-drawer';
import { SeedContractsTable } from '@/features/seed-contract/components/data-entries/seed-contracts-table';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { DeleteDeliveryRequisitionDialog } from '@/features/seed-requisition/components/delete-delivery-requisition-dialog';
import { DeliveryRequisitionDrawer } from '@/features/seed-requisition/components/delivery-requisition-drawer';
import { getApiErrorMessage } from '@/lib/api-client';

type DeliveryTarget = {
  contract: SeedContract;
  requisition: SeedContractRequisition | null;
};

export function DataEntriesTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<SeedContract | null>(null);
  const [deletingContract, setDeletingContract] = useState<SeedContract | null>(null);
  const [deliveryTarget, setDeliveryTarget] = useState<DeliveryTarget | null>(null);
  const [deletingDelivery, setDeletingDelivery] = useState<DeliveryTarget | null>(null);
  const columns = useMemo(() => createSeedContractColumns({ withActions: true }), []);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Add and update seed contract records for the current season.
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          {displayedRowCount !== null ? (
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          ) : null}
          <Button type="button" onClick={() => setCreateOpen(true)} aria-label="Add contract">
            <PlusIcon />
            <span className="hidden sm:inline">Add contract</span>
          </Button>
        </CardAction>
      </PageCardHeader>
      <PageCardContent>
        {isPending && contracts === undefined ? <DataTableSkeleton /> : null}

        {isError && contracts === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {contracts !== undefined ? (
          <SeedContractsTable
            columns={columns}
            data={contracts}
            onDisplayedRowCountChange={setDisplayedRowCount}
            onEdit={setEditingContract}
            onDelete={setDeletingContract}
            onAddDelivery={(contract) => setDeliveryTarget({ contract, requisition: null })}
            onEditDelivery={(contract, requisition) => setDeliveryTarget({ contract, requisition })}
            onDeleteDelivery={(contract, requisition) =>
              setDeletingDelivery({ contract, requisition })
            }
          />
        ) : null}
      </PageCardContent>

      <SeedContractDrawer
        contract={editingContract}
        open={createOpen || editingContract !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreateOpen(false);
            setEditingContract(null);
          }
        }}
      />

      <DeleteSeedContractDialog
        contract={deletingContract}
        open={deletingContract !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingContract(null);
        }}
      />

      <DeliveryRequisitionDrawer
        contract={deliveryTarget?.contract ?? null}
        requisition={deliveryTarget?.requisition ?? null}
        open={deliveryTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeliveryTarget(null);
        }}
      />

      <DeleteDeliveryRequisitionDialog
        contract={deletingDelivery?.contract ?? null}
        requisition={deletingDelivery?.requisition ?? null}
        open={deletingDelivery !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingDelivery(null);
        }}
      />
    </PageCard>
  );
}
