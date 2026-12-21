import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { useAssignFarmerOfficer } from '@/features/farmer-profile/fields/api/use-assign-officer';
import { OfficerCombobox } from '@/features/farmer-profile/fields/components/officer-combobox';

export type AssignOfficerTarget = { id: string; name: string };

export function AssignOfficerDialog({
  target,
  onOpenChange,
}: {
  target: AssignOfficerTarget | null;
  onOpenChange: (open: boolean) => void;
}) {
  const assignFarmer = useAssignFarmerOfficer();
  const [officerId, setOfficerId] = useState('');

  useEffect(() => {
    if (target) setOfficerId('');
  }, [target]);

  async function handleSave() {
    if (!target || !officerId) return;
    try {
      await assignFarmer.mutateAsync({ farmerId: target.id, officerId });
      onOpenChange(false);
    } catch {
      // Error toast is handled by the mutation.
    }
  }

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assign field officer</DialogTitle>
          <DialogDescription>
            All of {target?.name ?? 'this farmer'}'s fields and their open tasks move to this
            officer.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="assign-officer">Field officer</FieldLabel>
          <OfficerCombobox
            id="assign-officer"
            value={officerId}
            onValueChange={setOfficerId}
            disabled={assignFarmer.isPending}
          />
        </Field>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={!officerId || assignFarmer.isPending}
          >
            {assignFarmer.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
            Assign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
