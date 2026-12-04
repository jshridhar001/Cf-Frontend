import { useForm } from '@tanstack/react-form';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useMe } from '@/features/auth/api/use-me';
import { useCreateField } from '@/features/farmer-profile/fields/api/use-create-field';
import { FieldGeoInput } from '@/features/farmer-profile/fields/components/field-geo-input';
import { getFieldSurveyFromInput } from '@/features/farmer-profile/fields/lib/field-survey';
import { acresFromSquareMeters } from '@/features/farmer-profile/fields/lib/geo-metrics';
import { normalizeGeoLocationForStorage } from '@/features/farmer-profile/fields/lib/normalize-geo-location';

const positiveAcres = z
  .string()
  .trim()
  .min(1, 'Acres is required')
  .refine(
    (value) => /^\d+(\.\d{1,2})?$/.test(value),
    'Enter a valid number with up to 2 decimal places',
  )
  .refine((value) => Number.parseFloat(value) > 0, 'Must be greater than 0');

const createFieldFormSchema = z.object({
  name: z.string().trim().min(1, 'Field name is required').max(120),
  acres: positiveAcres,
  geoLocation: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true;
      const survey = getFieldSurveyFromInput(value);
      return survey !== null && survey.areaSquareMeters > 0;
    }, 'Upload a valid KML plot boundary.'),
});

export function AddFieldSheet({
  farmerId,
  open,
  onOpenChange,
}: {
  farmerId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: me, isPending } = useMe();
  const currentUserId = me?.user.id ?? '';

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle>Add field</SheetTitle>
          <SheetDescription>
            Register a land plot for this farmer. Add a KML boundary to map it, or just enter the
            acres. You can record farming activities on the field detail screen.
          </SheetDescription>
        </SheetHeader>
        {open && currentUserId ? (
          <AddFieldForm
            farmerId={farmerId}
            currentUserId={currentUserId}
            onOpenChange={onOpenChange}
          />
        ) : (
          <p className="px-6 pb-6 text-sm text-muted-foreground">
            {isPending ? 'Loading your account…' : 'You must be signed in to add a field.'}
          </p>
        )}
      </SheetContent>
    </Sheet>
  );
}

function AddFieldForm({
  farmerId,
  currentUserId,
  onOpenChange,
}: {
  farmerId: string;
  currentUserId: string;
  onOpenChange: (open: boolean) => void;
}) {
  const { mutateAsync: createField } = useCreateField();

  const form = useForm({
    defaultValues: {
      name: '',
      acres: '',
      geoLocation: '',
    },
    validators: { onSubmit: createFieldFormSchema },
    onSubmit: async ({ value }) => {
      const geoTrimmed = value.geoLocation.trim();
      try {
        await createField({
          farmerId,
          name: value.name.trim(),
          acres: value.acres.trim(),
          assignedOfficerId: currentUserId,
          ...(geoTrimmed ? { geoLocation: normalizeGeoLocationForStorage(geoTrimmed) } : {}),
        });
        onOpenChange(false);
      } catch {
        // Error toast is handled by the mutation.
      }
    },
  });

  return (
    <form
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup className="gap-6">
        <form.Field name="name">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="field-name">Field name</FieldLabel>
                <Input
                  id="field-name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="e.g. North plot"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="acres">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor="field-acres">Acres</FieldLabel>
                <FieldDescription>
                  Enter the area manually, or upload a KML boundary below to fill it in.
                </FieldDescription>
                <Input
                  id="field-acres"
                  inputMode="decimal"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                  placeholder="e.g. 2.5"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="geoLocation">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <FieldGeoInput
                id="field-geo-location"
                value={field.state.value}
                fieldName={form.state.values.name}
                onBlur={field.handleBlur}
                onChange={(next) => {
                  field.handleChange(next);
                  const survey = next.trim() ? getFieldSurveyFromInput(next) : null;
                  if (survey && survey.areaSquareMeters > 0) {
                    form.setFieldValue('acres', acresFromSquareMeters(survey.areaSquareMeters));
                  }
                }}
                isInvalid={isInvalid}
                errors={field.state.meta.errors}
              />
            );
          }}
        </form.Field>
      </FieldGroup>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Creating…
              </>
            ) : (
              'Create field'
            )}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
