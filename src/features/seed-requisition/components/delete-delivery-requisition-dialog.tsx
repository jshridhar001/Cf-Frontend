import { Trash2Icon } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { useDeleteSeedRequisition } from '@/features/seed-requisition/api/use-delete-seed-requisition';

interface DeleteDeliveryRequisitionDialogProps {
  contract: SeedContract | null;
  requisition: SeedContractRequisition | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function quantityLabel(requisition: SeedContractRequisition) {
  if (requisition.bags != null) return `${requisition.bags} bags`;
  if (requisition.acres != null) return `${requisition.acres} acres`;
  return 'this delivery';
}

export function DeleteDeliveryRequisitionDialog({
  contract,
  requisition,
  open,
  onOpenChange,
}: DeleteDeliveryRequisitionDialogProps) {
  const { mutateAsync: deleteRequisition, isPending } = useDeleteSeedRequisition();
  const farmerName = contract?.farmer.name ?? 'this farmer';
  const deliveryDate = requisition ? formatContractDate(requisition.deliveryDate) : null;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete delivery for {farmerName}?</AlertDialogTitle>
          <AlertDialogDescription>
            {requisition
              ? `This permanently removes ${quantityLabel(requisition)}${deliveryDate ? ` on ${deliveryDate}` : ''}. This cannot be undone.`
              : 'This permanently removes this delivery. This cannot be undone.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !requisition}
            onClick={() => {
              if (!requisition) return;
              void deleteRequisition(requisition.id)
                .then(() => onOpenChange(false))
                .catch(() => undefined);
            }}
          >
            {isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
