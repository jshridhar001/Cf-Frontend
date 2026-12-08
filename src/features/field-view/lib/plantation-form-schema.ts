import { z } from 'zod';

export function createPlantationFormSchema(fieldAcres: number | null) {
  return z
    .object({
      varietyId: z.string().min(1, 'Select a variety.'),
      seedSizeId: z.string().min(1, 'Select a seed size.'),
      bagsUsed: z
        .string()
        .trim()
        .min(1, 'Enter the bags used.')
        .regex(/^[1-9]\d*$/, 'Enter a whole number greater than 0.'),
      acresPlanted: z
        .string()
        .trim()
        .min(1, 'Enter the acres planted.')
        .refine((value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0, {
          message: 'Enter a number greater than 0.',
        }),
      startDate: z.string().min(1, 'Select a start date.'),
      endDate: z.string().min(1, 'Select an end date.'),
      remarks: z.string(),
    })
    .superRefine((value, ctx) => {
      if (value.startDate && value.endDate && value.endDate < value.startDate) {
        ctx.addIssue({
          code: 'custom',
          path: ['endDate'],
          message: 'End date must be on or after the start date.',
        });
      }
      if (fieldAcres == null || !/^\d+(\.\d{1,2})?$/.test(value.acresPlanted)) return;
      if (Number(value.acresPlanted) > fieldAcres) {
        ctx.addIssue({
          code: 'custom',
          path: ['acresPlanted'],
          message: 'Planted acres cannot exceed the field acres.',
        });
      }
    });
}

export type PlantationFormValues = z.infer<ReturnType<typeof createPlantationFormSchema>>;
