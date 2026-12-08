import { z } from 'zod';

export const fieldVisitFormSchema = z
  .object({
    startDate: z.string().min(1, 'Select a start date.'),
    endDate: z.string().min(1, 'Select an end date.'),
    observations: z.string().refine((value) => value.trim().length > 0, 'Enter observations.'),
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

export type FieldVisitFormValues = z.infer<typeof fieldVisitFormSchema>;
