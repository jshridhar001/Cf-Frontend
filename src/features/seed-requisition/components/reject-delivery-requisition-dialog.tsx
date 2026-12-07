import { XIcon } from 'lucide-react';
import { useState } from 'react';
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
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { useDecideSeedRequisition } from '@/features/seed-requisition/api/use-decide-seed-requisition';

interface RejectDeliveryRequisitionDialogProps {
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

export function RejectDeliveryRequisitionDialog({
  contract,
  requisition,
  open,
  onOpenChange,
}: RejectDeliveryRequisitionDialogProps) {
  const { mutateAsync: decide, isPending } = useDecideSeedRequisition();
  const [remarks, setRemarks] = useState('');
  const [touched, setTouched] = useState(false);
  const farmerName = contract?.farmer.name ?? 'this farmer';
  const deliveryDate = requisition ? formatContractDate(requisition.deliveryDate) : null;
  const trimmed = remarks.trim();
  const isInvalid = touched && trimmed.length === 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    if (!nextOpen) {
      setRemarks('');
      setTouched(false);
    }
    onOpenChange(nextOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <XIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Reject delivery for {farmerName}?</AlertDialogTitle>
          <AlertDialogDescription>
            {requisition
              ? `This rejects ${quantityLabel(requisition)}${deliveryDate ? ` on ${deliveryDate}` : ''}. Remarks are required.`
              : 'This rejects the selected delivery. Remarks are required.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Field data-invalid={isInvalid}>
          <FieldLabel htmlFor="rejection-remarks">Rejection remarks</FieldLabel>
          <Textarea
            id="rejection-remarks"
            value={remarks}
            onBlur={() => setTouched(true)}
            onChange={(event) => setRemarks(event.target.value)}
            disabled={isPending}
          />
          {isInvalid ? <FieldError errors={[{ message: 'Enter rejection remarks.' }]} /> : null}
        </Field>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !requisition || trimmed.length === 0}
            onClick={() => {
              if (!requisition || trimmed.length === 0) {
                setTouched(true);
                return;
              }
              void decide({
                requisitionId: requisition.id,
                body: { decision: 'REJECTED', rejectionRemarks: trimmed },
              })
                .then(() => handleOpenChange(false))
                .catch(() => undefined);
            }}
          >
            {isPending ? 'Rejecting…' : 'Reject'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
