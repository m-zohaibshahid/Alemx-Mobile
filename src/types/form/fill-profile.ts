import { type z } from 'zod';
import { fillProfileSchema } from 'lib/validations/fill-profile';

export type FillProfileFormData = z.infer<typeof fillProfileSchema>;
