import { z } from 'zod';

const DECIMAL = /^(?:0|[1-9]\d*)(?:\.\d{0,3})?$/;

function isPositiveDecimal(value: string) {
  if (!DECIMAL.test(value)) return false;
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0;
}

function isNonNegativeDecimal(value: string) {
  if (!DECIMAL.test(value)) return false;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0;
}

function isPositiveInteger(value: string) {
  return /^[1-9]\d*$/.test(value);
}

function isNonNegativeInteger(value: string) {
  return /^(?:0|[1-9]\d*)$/.test(value);
}

const positiveDecimal = z
  .string()
  .refine(isPositiveDecimal, 'Enter a number greater than 0, with up to 3 decimal places.');
const nonNegativeDecimal = z
  .string()
  .refine(isNonNegativeDecimal, 'Enter a number, 0 or greater, with up to 3 decimal places.');
const positiveInteger = z.string().refine(isPositiveInteger, 'Enter a whole number of at least 1.');
const nonNegativeInteger = z
  .string()
  .refine(isNonNegativeInteger, 'Enter a whole number, 0 or greater.');
const optionalNonNegativeInteger = z
  .string()
  .refine(
    (value) => value === '' || isNonNegativeInteger(value),
    'Enter a whole number, 0 or greater.',
  );

export const tuberRecordSchema = z.object({
  key: z.string(),
  tuberSizeId: z.string().min(1, 'Select a tuber size.'),
  quantity: nonNegativeInteger,
  weightKg: nonNegativeDecimal,
});

export const stripSchema = z
  .object({
    key: z.string(),
    type: z
      .union([z.literal(''), z.literal('PRE_DEHAULMING'), z.literal('POST_DEHAULMING')])
      .refine((value) => value !== '', 'Select a strip type.'),
    startDate: z.string().min(1, 'Select a start date.'),
    endDate: z.string().min(1, 'Select an end date.'),
    stripLength: positiveDecimal,
    stripWidth: positiveDecimal,
    numberOfPlants: positiveInteger,
    stemsPerPlant: optionalNonNegativeInteger,
    remarks: z.string(),
    tuberRecords: z.array(tuberRecordSchema).min(1, 'Add at least one tuber record.'),
  })
  .superRefine((strip, ctx) => {
    if (strip.startDate && strip.endDate && strip.endDate < strip.startDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'End date must be on or after the start date.',
      });
    }

    const seen = new Set<string>();
    strip.tuberRecords.forEach((record, index) => {
      if (!record.tuberSizeId) return;
      if (seen.has(record.tuberSizeId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['tuberRecords', index, 'tuberSizeId'],
          message: 'This tuber size is already on this strip.',
        });
        return;
      }
      seen.add(record.tuberSizeId);
    });
  });

export const stripTestGroupFormSchema = z.object({
  name: z.string().refine((value) => value.trim().length > 0, 'Enter a group name.'),
  stripTests: z.array(stripSchema).min(1, 'Add at least one strip.'),
});

export type StripTestGroupFormValues = z.infer<typeof stripTestGroupFormSchema>;
