import { useForm } from '@tanstack/react-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';
import { useCreateSeedRequisition } from '@/features/seed-requisition/api/use-create-seed-requisition';
import { useUpdateSeedRequisition } from '@/features/seed-requisition/api/use-update-seed-requisition';
import { availableContractQuantity } from '@/features/seed-requisition/lib/requisition-quantity';
import {
  parseRequestedAcres,
  toDateInputValue,
  toDeliveryDateParam,
} from '@/features/seed-requisition/types';

const ACRES_MAX_DECIMALS = 2;

function sanitizeAcresInput(raw: string): string {
  const value = raw.replace(/[^\d.]/g, '');
  const firstDot = value.indexOf('.');
  if (firstDot === -1) return value;
  const integer = value.slice(0, firstDot);
  const fraction = value
    .slice(firstDot + 1)
    .replace(/\./g, '')
    .slice(0, ACRES_MAX_DECIMALS);
  return `${integer}.${fraction}`;
}

function acresHasAtMostDecimals(value: string, maxDecimals: number): boolean {
  const fraction = value.trim().split('.')[1];
  return !fraction || fraction.length <= maxDecimals;
}

function formatRemainingLabel(unit: 'bags' | 'acres', remaining: number) {
  if (unit === 'bags') {
    const amount = String(Math.trunc(remaining));
    return `${amount} ${Math.abs(Math.trunc(remaining)) === 1 ? 'bag' : 'bags'} still available on this contract.`;
  }
  const amount = String(remaining);
  return `${amount} ${Math.abs(remaining) === 1 ? 'acre' : 'acres'} still available on this contract.`;
}

interface DeliveryRequisitionFormProps {
  contract: SeedContract;
  requisition?: SeedContractRequisition | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DeliveryRequisitionForm({
  contract,
  requisition,
  onSuccess,
  onCancel,
}: DeliveryRequisitionFormProps) {
  const isEdit = requisition != null;
  const createRequisition = useCreateSeedRequisition();
  const updateRequisition = useUpdateSeedRequisition();
  const isSaving = createRequisition.isPending || updateRequisition.isPending;

  const availability = availableContractQuantity(contract, {
    excludeRequisitionId: requisition?.id,
  });
  const unit = availability?.unit ?? (contract.requestedBags != null ? 'bags' : 'acres');
  const remaining = availability?.remaining ?? 0;

  const form = useForm({
    defaultValues: {
      deliveryDate: requisition ? toDateInputValue(requisition.deliveryDate) : '',
      quantity:
        unit === 'bags'
          ? requisition?.bags != null
            ? String(requisition.bags)
            : ''
          : requisition?.acres != null
            ? String(Number(requisition.acres))
            : '',
    },
    validators: {
      onSubmit: z
        .object({
          deliveryDate: z.string().min(1, 'Delivery date is required.'),
          quantity: z.string(),
        })
        .superRefine((value, ctx) => {
          if (unit === 'bags') {
            const bags = Number(value.quantity);
            if (!value.quantity.trim() || !Number.isInteger(bags) || bags <= 0) {
              ctx.addIssue({
                code: 'custom',
                path: ['quantity'],
                message: 'Enter a whole number of bags greater than 0.',
              });
              return;
            }
            if (bags > remaining + 0.001) {
              ctx.addIssue({
                code: 'custom',
                path: ['quantity'],
                message: `Only ${Math.max(0, Math.trunc(remaining))} bags remain on this contract.`,
              });
            }
            return;
          }

          const acres = Number(value.quantity);
          if (!value.quantity.trim() || !Number.isFinite(acres) || acres <= 0) {
            ctx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: 'Enter acres greater than 0.',
            });
            return;
          }
          if (!acresHasAtMostDecimals(value.quantity, ACRES_MAX_DECIMALS)) {
            ctx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: `Enter acres with up to ${ACRES_MAX_DECIMALS} decimal places.`,
            });
            return;
          }
          if (acres > remaining + 0.001) {
            ctx.addIssue({
              code: 'custom',
              path: ['quantity'],
              message: `Only ${Math.max(0, remaining)} acres remain on this contract.`,
            });
          }
        }),
    },
    onSubmit: async ({ value }) => {
      const body =
        unit === 'bags'
          ? {
              deliveryDate: toDeliveryDateParam(value.deliveryDate),
              bags: Number(value.quantity),
            }
          : {
              deliveryDate: toDeliveryDateParam(value.deliveryDate),
              acres: parseRequestedAcres(value.quantity),
            };

      if (isEdit) {
        await updateRequisition.mutateAsync({ requisitionId: requisition.id, body });
      } else {
        await createRequisition.mutateAsync({ contractId: contract.id, ...body });
        form.reset();
      }
      onSuccess?.();
    },
  });

  return (
    <form
      id={isEdit ? 'edit-delivery-requisition-form' : 'create-delivery-requisition-form'}
      className="min-w-0"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <div className="mb-4 rounded-xl border bg-muted/40 px-3.5 py-3 text-sm">
        <p className="font-medium">{contract.farmer.name}</p>
        <p className="text-muted-foreground">
          {[contract.variety.name, contract.farmer.station.name].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-2 text-muted-foreground">{formatRemainingLabel(unit, remaining)}</p>
      </div>

      <FieldGroup>
        <form.Field name="deliveryDate">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <DatePickerInput
                  id={field.name}
                  label="Delivery date"
                  placeholder="Select date"
                  value={field.state.value ? parseDateOnlyString(field.state.value) : undefined}
                  aria-invalid={isInvalid}
                  disabled={isSaving}
                  onChange={(date) => field.handleChange(date ? formatDateOnlyString(date) : '')}
                  onBlur={field.handleBlur}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="quantity">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>{unit === 'bags' ? 'Bags' : 'Acres'}</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  inputMode={unit === 'bags' ? 'numeric' : 'decimal'}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(
                      unit === 'bags'
                        ? event.target.value.replace(/[^\d]/g, '')
                        : sanitizeAcresInput(event.target.value),
                    )
                  }
                  aria-invalid={isInvalid}
                  placeholder={unit === 'bags' ? '10' : '1.50'}
                  disabled={isSaving || remaining <= 0}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" disabled={isSaving} onClick={() => onCancel?.()}>
          Cancel
        </Button>
        <form.Subscribe selector={(state) => state.canSubmit}>
          {(canSubmit) => (
            <Button type="submit" disabled={!canSubmit || isSaving || (!isEdit && remaining <= 0)}>
              {isSaving ? 'Saving…' : isEdit ? 'Save changes' : 'Schedule delivery'}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
