import { useIsMutating } from '@tanstack/react-query';
import { MasterFormDrawer } from '@/features/master/components/master-form-drawer';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { DeliveryRequisitionForm } from '@/features/seed-requisition/components/delivery-requisition-form';

interface DeliveryRequisitionDrawerProps {
  contract: SeedContract | null;
  requisition?: SeedContractRequisition | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeliveryRequisitionDrawer({
  contract,
  requisition = null,
  open,
  onOpenChange,
}: DeliveryRequisitionDrawerProps) {
  const isEdit = requisition != null;
  const isCreating = useIsMutating({ mutationKey: ['seed-requisition', 'create'] }) > 0;
  const isUpdating = useIsMutating({ mutationKey: ['seed-requisition', 'update'] }) > 0;
  const isMutating = isCreating || isUpdating;

  return (
    <MasterFormDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit delivery' : 'Schedule delivery'}
      description={
        isEdit
          ? 'Update the delivery date or quantity for this contract.'
          : 'Request part of this contract for a specific delivery date.'
      }
      isMutating={isMutating}
    >
      {contract ? (
        <DeliveryRequisitionForm
          key={isEdit ? (requisition?.id ?? 'edit') : `create-${contract.id}`}
          contract={contract}
          requisition={requisition}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      ) : null}
    </MasterFormDrawer>
  );
}
