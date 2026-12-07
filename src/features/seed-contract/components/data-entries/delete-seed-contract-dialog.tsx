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
import { useDeleteSeedContract } from '@/features/seed-contract/api/use-delete-seed-contract';
import type { SeedContract } from '@/features/seed-contract/types';

interface DeleteSeedContractDialogProps {
  contract: SeedContract | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteSeedContractDialog({
  contract,
  open,
  onOpenChange,
}: DeleteSeedContractDialogProps) {
  const { mutateAsync: deleteContract, isPending } = useDeleteSeedContract();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  const farmerName = contract?.farmer.name;
  const varietyName = contract?.variety.name;

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2Icon />
          </AlertDialogMedia>
          <AlertDialogTitle>
            Delete {farmerName ? `${farmerName}'s` : 'this'} seed contract?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {contract
              ? `This will permanently delete the ${varietyName ?? 'seed'} contract for ${farmerName ?? 'this farmer'}. Linked requisitions may also be removed. This cannot be undone.`
              : 'This will permanently delete this seed contract. This cannot be undone.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={isPending || !contract}
            onClick={() => {
              if (!contract) return;
              void deleteContract(contract.id)
                .then(() => {
                  onOpenChange(false);
                })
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
