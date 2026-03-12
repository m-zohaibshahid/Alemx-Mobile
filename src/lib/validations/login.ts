import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .email("Invalid Email"),
  password: z
    .string()
    .min(5, 'At least 5 characters is required')
});
