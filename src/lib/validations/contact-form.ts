import { z } from 'zod';

export const contactFormSchema = z.object({
  issue: z
    .string()
    .min(1, 'Please, choose an issue'),
  message: z
    .string()
    .min(2, 'At least 2 characters are required'),
});
