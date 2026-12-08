import { z } from 'zod';
import { getFieldSurveyFromInput } from '@/features/farmer-profile/fields/lib/field-survey';
import { parseGeoLocationInput } from '@/features/farmer-profile/fields/lib/parse-geo-location';

const positiveAcres = z
  .string()
  .trim()
  .min(1, 'Acres is required')
  .refine(
    (value) => /^\d+(\.\d{1,2})?$/.test(value),
    'Enter a valid number with up to 2 decimal places',
  )
  .refine((value) => Number.parseFloat(value) > 0, 'Must be greater than 0');

export const createFieldFormSchema = z.object({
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

export const editFieldFormSchema = z.object({
  name: z.string().trim().min(1, 'Field name is required').max(120),
  acres: positiveAcres,
  geoLocation: z
    .string()
    .trim()
    .refine(
      (value) => !value || parseGeoLocationInput(value).success,
      'Upload a valid KML plot boundary.',
    ),
});

export type CreateFieldFormValues = z.infer<typeof createFieldFormSchema>;
export type EditFieldFormValues = z.infer<typeof editFieldFormSchema>;
