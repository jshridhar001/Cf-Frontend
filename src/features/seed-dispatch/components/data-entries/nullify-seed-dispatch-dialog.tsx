import { BanIcon } from 'lucide-react';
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
import { useNullifySeedDispatch } from '@/features/seed-dispatch/api/use-nullify-seed-dispatch';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

interface NullifySeedDispatchDialogProps {
  dispatch: SeedDispatch | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NullifySeedDispatchDialog({
  dispatch,
  open,
  onOpenChange,
}: NullifySeedDispatchDialogProps) {
  const { mutateAsync: nullify, isPending } = useNullifySeedDispatch();
  const truckNumber = dispatch?.truckNumber?.trim();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <BanIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Mark dispatch as null?</AlertDialogTitle>
          <AlertDialogDescription>
            {truckNumber
              ? `This marks truck ${truckNumber} as null, reverses requisition fulfillment for its stops, and keeps the row visible. This cannot be undone.`
              : 'This marks the dispatch as null, reverses requisition fulfillment for its stops, and keeps the row visible. This cannot be undone.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !dispatch}
            onClick={() => {
              if (!dispatch) return;
              void nullify({
                dispatchId: dispatch.id,
                truckNumber: dispatch.truckNumber,
              })
                .then(() => onOpenChange(false))
                .catch(() => undefined);
            }}
          >
            {isPending ? 'Marking…' : 'Mark as null'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
