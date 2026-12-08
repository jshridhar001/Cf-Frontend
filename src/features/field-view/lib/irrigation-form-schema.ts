import { z } from 'zod';

export const irrigationFormSchema = z
  .object({
    cycleNumber: z
      .string()
      .trim()
      .min(1, 'Enter the cycle number.')
      .regex(/^[1-9]\d*$/, 'Enter a whole number greater than 0.'),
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
  });

export type IrrigationFormValues = z.infer<typeof irrigationFormSchema>;
