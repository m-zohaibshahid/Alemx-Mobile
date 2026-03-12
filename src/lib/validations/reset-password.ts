import { z } from 'zod';

export const resetPasswordSchema = z.object({
  new_password: z
    .string()
    .min(5, 'At least 5 characters is required'),
  password_confirm: z
    .string()
    .min(5, 'At least 5 characters is required')
});
