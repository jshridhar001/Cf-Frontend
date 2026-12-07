import { CheckIcon } from 'lucide-react';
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
import { useDecideSeedRequisition } from '@/features/seed-requisition/api/use-decide-seed-requisition';

interface ApproveDeliveryRequisitionDialogProps {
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

export function ApproveDeliveryRequisitionDialog({
  contract,
  requisition,
  open,
  onOpenChange,
}: ApproveDeliveryRequisitionDialogProps) {
  const { mutateAsync: decide, isPending } = useDecideSeedRequisition();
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
          <AlertDialogMedia className="bg-primary/10 text-primary">
            <CheckIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Approve delivery for {farmerName}?</AlertDialogTitle>
          <AlertDialogDescription>
            {requisition
              ? `This approves ${quantityLabel(requisition)}${deliveryDate ? ` on ${deliveryDate}` : ''}.`
              : 'This approves the selected delivery.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            disabled={isPending || !requisition}
            onClick={() => {
              if (!requisition) return;
              void decide({
                requisitionId: requisition.id,
                body: { decision: 'APPROVED' },
              })
                .then(() => onOpenChange(false))
                .catch(() => undefined);
            }}
          >
            {isPending ? 'Approving…' : 'Approve'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
