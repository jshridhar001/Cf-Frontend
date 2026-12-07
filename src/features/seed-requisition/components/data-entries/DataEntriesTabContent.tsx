import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { ApproveDeliveryRequisitionDialog } from '@/features/seed-requisition/components/approve-delivery-requisition-dialog';
import { createSeedRequisitionColumns } from '@/features/seed-requisition/components/data-entries/columns';
import { SeedRequisitionsTable } from '@/features/seed-requisition/components/data-entries/seed-requisitions-table';
import { DeleteDeliveryRequisitionDialog } from '@/features/seed-requisition/components/delete-delivery-requisition-dialog';
import { DeliveryRequisitionDrawer } from '@/features/seed-requisition/components/delivery-requisition-drawer';
import { RejectDeliveryRequisitionDialog } from '@/features/seed-requisition/components/reject-delivery-requisition-dialog';
import {
  type ContractRequestRow,
  contractRequestRows,
} from '@/features/seed-requisition/lib/contract-request-rows';
import { contractRemainders } from '@/features/seed-requisition/lib/requisition-quantity';
import { getApiErrorMessage } from '@/lib/api-client';

export function DataEntriesTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [deliveryTarget, setDeliveryTarget] = useState<ContractRequestRow | null>(null);
  const [editingDelivery, setEditingDelivery] = useState<ContractRequestRow | null>(null);
  const [deletingDelivery, setDeletingDelivery] = useState<ContractRequestRow | null>(null);
  const [approvingDelivery, setApprovingDelivery] = useState<ContractRequestRow | null>(null);
  const [rejectingDelivery, setRejectingDelivery] = useState<ContractRequestRow | null>(null);

  const rows = useMemo(() => contractRequestRows(contracts ?? []), [contracts]);
  const remainders = useMemo(() => contractRemainders(contracts ?? []), [contracts]);
  const columns = useMemo(
    () => createSeedRequisitionColumns(remainders, { withActions: true }),
    [remainders],
  );
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review each seed contract, schedule deliveries, and approve or reject pending requests.
        </CardDescription>
        {displayedRowCount !== null ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          </CardAction>
        ) : null}
      </PageCardHeader>
      <PageCardContent>
        {isPending && contracts === undefined ? <DataTableSkeleton /> : null}

        {isError && contracts === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {contracts !== undefined ? (
          <SeedRequisitionsTable
            columns={columns}
            data={rows}
            remainders={remainders}
            onDisplayedRowCountChange={setDisplayedRowCount}
            onAddDelivery={(row) => setDeliveryTarget({ ...row, requisition: null })}
            onEditDelivery={setEditingDelivery}
            onDeleteDelivery={setDeletingDelivery}
            onApproveDelivery={setApprovingDelivery}
            onRejectDelivery={setRejectingDelivery}
          />
        ) : null}
      </PageCardContent>

      <DeliveryRequisitionDrawer
        contract={deliveryTarget?.contract ?? editingDelivery?.contract ?? null}
        requisition={editingDelivery?.requisition ?? null}
        open={deliveryTarget !== null || editingDelivery !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeliveryTarget(null);
            setEditingDelivery(null);
          }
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

      <ApproveDeliveryRequisitionDialog
        contract={approvingDelivery?.contract ?? null}
        requisition={approvingDelivery?.requisition ?? null}
        open={approvingDelivery !== null}
        onOpenChange={(open) => {
          if (!open) setApprovingDelivery(null);
        }}
      />

      <RejectDeliveryRequisitionDialog
        contract={rejectingDelivery?.contract ?? null}
        requisition={rejectingDelivery?.requisition ?? null}
        open={rejectingDelivery !== null}
        onOpenChange={(open) => {
          if (!open) setRejectingDelivery(null);
        }}
      />
    </PageCard>
  );
}
