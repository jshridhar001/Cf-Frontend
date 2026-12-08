import { z } from 'zod';

const plantCount = z.string().refine((value) => {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^\d+(\.\d{1,3})?$/.test(trimmed);
}, 'Enter a number, 0 or greater, with up to 3 decimal places.');

export const rougingFormSchema = z
  .object({
    startDate: z.string().min(1, 'Select a start date.'),
    endDate: z.string().min(1, 'Select an end date.'),
    virusInfectedPlantsRemoved: plantCount,
    offVarietyTypeRemoval: plantCount,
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
  });

export type RougingFormValues = z.infer<typeof rougingFormSchema>;
