import { useForm } from '@tanstack/react-form';
import { type ReactNode, useEffect, useRef } from 'react';
import * as z from 'zod';
import { SearchableOptionCombobox } from '@/components/searchable-option-combobox';
import { Button } from '@/components/ui/button';
import {
  DatePickerInput,
  formatDateOnlyString,
  parseDateOnlyString,
} from '@/components/ui/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useVarieties } from '@/features/master/api/use-varieties';
import { useFarmers } from '@/features/master/farmers/api/use-farmers';
import type { SeedSize } from '@/features/master/types';
import { useCreateSeedContract } from '@/features/seed-contract/api/use-create-seed-contract';
import { useUpdateSeedContract } from '@/features/seed-contract/api/use-update-seed-contract';
import {
  type CreateSeedContractBody,
  parseRequestedAcres,
  type SeedContract,
  toContractDateParam,
  toDateInputValue,
} from '@/features/seed-contract/types';

const NONE_EXPECTED_SIZE = '__none__';
const ACRES_MAX_DECIMALS = 2;
const QUANTITY_TYPES = ['bags', 'acres'] as const;

const QUANTITY_TAB_LIST_CLASS =
  'grid h-11 w-full min-w-0 grid-cols-2 items-stretch overflow-hidden rounded-full bg-muted p-1 group-data-horizontal/tabs:h-11 sm:h-10 sm:group-data-horizontal/tabs:h-10';

const QUANTITY_TAB_TRIGGER_CLASS =
  'h-full min-h-0 w-full min-w-0 rounded-full border-0 px-2 py-0 shadow-none ring-0 after:hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground';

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

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function createFormSchema(allowZero: boolean) {
  const isBelowMin = (quantity: number) => (allowZero ? quantity < 0 : quantity <= 0);
  return z
    .object({
      farmerId: z.string().min(1, 'Select a farmer.'),
      varietyId: z.string().min(1, 'Select a variety.'),
      expectedSizeId: z.string(),
      quantityType: z.enum(QUANTITY_TYPES),
      requestedBags: z.string(),
      requestedAcres: z.string(),
      contractDate: z.string().min(1, 'Contract date is required.'),
      requisitionDate: z.string(),
      remarks: z.string(),
      engContractUrl: z.string(),
      hindiContractUrl: z.string(),
    })
    .superRefine((value, ctx) => {
      if (value.engContractUrl.trim() && !isHttpUrl(value.engContractUrl.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['engContractUrl'],
          message: 'Enter a valid URL.',
        });
      }
      if (value.hindiContractUrl.trim() && !isHttpUrl(value.hindiContractUrl.trim())) {
        ctx.addIssue({
          code: 'custom',
          path: ['hindiContractUrl'],
          message: 'Enter a valid URL.',
        });
      }
      if (value.quantityType === 'bags') {
        const bags = Number(value.requestedBags);
        if (!value.requestedBags.trim() || !Number.isInteger(bags) || isBelowMin(bags)) {
          ctx.addIssue({
            code: 'custom',
            path: ['requestedBags'],
            message: allowZero
              ? 'Enter a whole number of bags, 0 or greater.'
              : 'Enter a whole number of bags greater than 0.',
          });
        }
      } else {
        const acres = Number(value.requestedAcres);
        if (!value.requestedAcres.trim() || !Number.isFinite(acres) || isBelowMin(acres)) {
          ctx.addIssue({
            code: 'custom',
            path: ['requestedAcres'],
            message: allowZero ? 'Enter acres, 0 or greater.' : 'Enter acres greater than 0.',
          });
        } else if (!acresHasAtMostDecimals(value.requestedAcres, ACRES_MAX_DECIMALS)) {
          ctx.addIssue({
            code: 'custom',
            path: ['requestedAcres'],
            message: `Enter acres with up to ${ACRES_MAX_DECIMALS} decimal places.`,
          });
        }
      }
    });
}

function ExpectedSizeChoices({
  varietyId,
  children,
}: {
  varietyId: string;
  children: (seedSizes: SeedSize[], ready: boolean) => ReactNode;
}) {
  const enabled = varietyId.length > 0;
  const { data, isPending } = useSeedSizes(varietyId, { enabled });
  return children(enabled ? (data ?? []) : [], !enabled || !isPending);
}

function ClearStaleExpectedSize({ stale, onClear }: { stale: boolean; onClear: () => void }) {
  const onClearRef = useRef(onClear);
  onClearRef.current = onClear;

  useEffect(() => {
    if (stale) onClearRef.current();
  }, [stale]);

  return null;
}

interface SeedContractFormProps {
  contract?: SeedContract | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function SeedContractForm({ contract, onSuccess, onCancel }: SeedContractFormProps) {
  const isEdit = contract != null;
  const createContract = useCreateSeedContract();
  const updateContract = useUpdateSeedContract();
  const { data: farmerRecords, isPending: farmersPending } = useFarmers();
  const { data: varietyRecords, isPending: varietiesPending } = useVarieties();
  const farmers = farmerRecords ?? [];
  const varieties = varietyRecords ?? [];
  const optionsPending = farmersPending || varietiesPending;
  const isSavingForm = createContract.isPending || updateContract.isPending;
  const isPending = isSavingForm || optionsPending;

  const form = useForm({
    defaultValues: {
      farmerId: contract?.farmer.id ?? '',
      varietyId: contract?.variety.id ?? '',
      expectedSizeId: contract?.expectedSize?.id ?? '',
      quantityType:
        !contract ||
        (contract.requestedAcres != null && contract.requestedAcres !== '') ||
        contract.requestedBags == null
          ? ('acres' as const)
          : ('bags' as const),
      requestedBags: contract?.requestedBags != null ? String(contract.requestedBags) : '',
      requestedAcres: contract?.requestedAcres != null ? String(contract.requestedAcres) : '',
      contractDate: contract?.contractDate
        ? toDateInputValue(contract.contractDate)
        : todayIsoDate(),
      requisitionDate: contract ? toDateInputValue(contract.requisitionDate) : '',
      remarks: contract?.remarks ?? '',
      engContractUrl: contract?.engContractUrl ?? '',
      hindiContractUrl: contract?.hindiContractUrl ?? '',
    },
    validators: {
      onSubmit: createFormSchema(isEdit),
    },
    onSubmit: async ({ value }) => {
      const remarks = value.remarks.trim();
      const requisitionDate = value.requisitionDate.trim();
      const expectedSizeId = value.expectedSizeId.trim();
      const expectedSizePayload = isEdit
        ? { expectedSizeId: expectedSizeId || null }
        : expectedSizeId
          ? { expectedSizeId }
          : {};
      const body: CreateSeedContractBody = {
        farmerId: value.farmerId,
        varietyId: value.varietyId,
        contractDate: toContractDateParam(value.contractDate),
        ...expectedSizePayload,
        ...(requisitionDate ? { requisitionDate: toContractDateParam(requisitionDate) } : {}),
        ...(remarks ? { remarks } : {}),
        ...(value.quantityType === 'bags'
          ? { requestedBags: Number(value.requestedBags) }
          : { requestedAcres: parseRequestedAcres(value.requestedAcres) }),
        ...(isEdit
          ? {
              engContractUrl: value.engContractUrl.trim() || null,
              hindiContractUrl: value.hindiContractUrl.trim() || null,
            }
          : {}),
      };

      if (isEdit) {
        await updateContract.mutateAsync({ contractId: contract.id, body });
      } else {
        await createContract.mutateAsync(body);
        form.reset();
      }
      onSuccess?.();
    },
  });

  const singleFarmerId = !isEdit && farmers.length === 1 ? farmers[0].id : '';

  useEffect(() => {
    if (!singleFarmerId || form.state.values.farmerId) return;
    form.setFieldValue('farmerId', singleFarmerId);
  }, [form, singleFarmerId]);

  return (
    <form
      id={isEdit ? 'edit-seed-contract-form' : 'create-seed-contract-form'}
      className="min-w-0"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field name="farmerId">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Farmer</FieldLabel>
                <SearchableOptionCombobox
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  onBlur={field.handleBlur}
                  isInvalid={isInvalid}
                  placeholder="Select farmer"
                  emptyMessage="No farmers found"
                  disabled={isPending}
                  options={farmers.map((farmer) => ({
                    id: farmer.id,
                    label: farmer.accountNumber
                      ? `${farmer.name} (#${farmer.accountNumber})`
                      : farmer.name,
                  }))}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="varietyId">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Variety</FieldLabel>
                <SearchableOptionCombobox
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                  onBlur={field.handleBlur}
                  isInvalid={isInvalid}
                  placeholder="Select variety"
                  emptyMessage="No varieties found"
                  disabled={isPending}
                  options={varieties.map((variety) => ({
                    id: variety.id,
                    label: variety.name,
                  }))}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.values.varietyId}>
          {(varietyId) => (
            <ExpectedSizeChoices varietyId={varietyId}>
              {(seedSizes, ready) => (
                <form.Field name="expectedSizeId">
                  {(field) => {
                    const selectedId = field.state.value;
                    const stale =
                      selectedId.length > 0 &&
                      (!varietyId || (ready && !seedSizes.some((size) => size.id === selectedId)));
                    return (
                      <Field>
                        <ClearStaleExpectedSize
                          stale={stale}
                          onClear={() => field.handleChange('')}
                        />
                        <FieldLabel htmlFor={field.name}>Expected size (optional)</FieldLabel>
                        <SearchableOptionCombobox
                          id={field.name}
                          name={field.name}
                          value={selectedId}
                          onValueChange={(next) =>
                            field.handleChange(next === NONE_EXPECTED_SIZE ? '' : next)
                          }
                          onBlur={field.handleBlur}
                          isInvalid={false}
                          placeholder={varietyId ? 'Select seed size' : 'Select a variety first'}
                          emptyMessage="No seed sizes found"
                          disabled={isPending || !varietyId || !ready}
                          options={[
                            ...(selectedId
                              ? [{ id: NONE_EXPECTED_SIZE, label: 'No expected size' }]
                              : []),
                            ...seedSizes.map((size) => ({
                              id: size.id,
                              label: size.name,
                            })),
                          ]}
                        />
                      </Field>
                    );
                  }}
                </form.Field>
              )}
            </ExpectedSizeChoices>
          )}
        </form.Subscribe>

        <form.Field name="quantityType">
          {(quantityField) => (
            <Field className="w-full min-w-0">
              <FieldLabel>Quantity</FieldLabel>
              <Tabs
                value={quantityField.state.value}
                onValueChange={(next) => {
                  if (next === 'bags' || next === 'acres') quantityField.handleChange(next);
                }}
                className="w-full min-w-0 gap-3"
              >
                <TabsList className={QUANTITY_TAB_LIST_CLASS}>
                  <TabsTrigger
                    value="acres"
                    disabled={isPending}
                    className={QUANTITY_TAB_TRIGGER_CLASS}
                  >
                    Acres
                  </TabsTrigger>
                  <TabsTrigger
                    value="bags"
                    disabled={isPending}
                    className={QUANTITY_TAB_TRIGGER_CLASS}
                  >
                    Bags
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="acres">
                  <form.Field name="requestedAcres">
                    {(field) => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>Requested acres</FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            inputMode="decimal"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(sanitizeAcresInput(e.target.value))}
                            aria-invalid={isInvalid}
                            placeholder="2.50"
                            disabled={isPending}
                          />
                          {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                        </Field>
                      );
                    }}
                  </form.Field>
                </TabsContent>
                <TabsContent value="bags">
                  <form.Field name="requestedBags">
                    {(field) => {
                      const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                      return (
                        <Field data-invalid={isInvalid}>
                          <FieldLabel htmlFor={field.name}>Requested bags</FieldLabel>
                          <Input
                            id={field.name}
                            name={field.name}
                            inputMode="numeric"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(e.target.value.replace(/[^\d]/g, ''))
                            }
                            aria-invalid={isInvalid}
                            placeholder="40"
                            disabled={isPending}
                          />
                          {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                        </Field>
                      );
                    }}
                  </form.Field>
                </TabsContent>
              </Tabs>
            </Field>
          )}
        </form.Field>

        <form.Field name="contractDate">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <DatePickerInput
                  id={field.name}
                  label="Contract date"
                  placeholder="Select date"
                  value={field.state.value ? parseDateOnlyString(field.state.value) : undefined}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                  onChange={(date) => field.handleChange(date ? formatDateOnlyString(date) : '')}
                  onBlur={field.handleBlur}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        <form.Field name="requisitionDate">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <DatePickerInput
                  id={field.name}
                  label="Requisition date (optional)"
                  placeholder="Select date"
                  value={field.state.value ? parseDateOnlyString(field.state.value) : undefined}
                  aria-invalid={isInvalid}
                  disabled={isPending}
                  onChange={(date) => field.handleChange(date ? formatDateOnlyString(date) : '')}
                  onBlur={field.handleBlur}
                />
                {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
              </Field>
            );
          }}
        </form.Field>

        {isEdit ? (
          <>
            <form.Field name="engContractUrl">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>English contract URL</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="url"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="https://"
                      disabled={isPending}
                    />
                    {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                  </Field>
                );
              }}
            </form.Field>
            <form.Field name="hindiContractUrl">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Hindi contract URL</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="url"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="https://"
                      disabled={isPending}
                    />
                    {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                  </Field>
                );
              }}
            </form.Field>
          </>
        ) : null}

        <form.Field name="remarks">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name}>Remarks (optional)</FieldLabel>
              <Textarea
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                disabled={isPending}
              />
            </Field>
          )}
        </form.Field>
      </FieldGroup>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isSavingForm}
          onClick={() => onCancel?.()}
        >
          Cancel
        </Button>
        <form.Subscribe selector={(state) => state.canSubmit}>
          {(canSubmit) => (
            <Button type="submit" disabled={!canSubmit || isPending}>
              {isSavingForm ? 'Saving…' : isEdit ? 'Save changes' : 'Create contract'}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  );
}
