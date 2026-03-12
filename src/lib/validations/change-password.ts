import { z } from 'zod';

export const changePasswordSchema = z.object({
  newPassword: z
    .string()
    .min(1, { message: '' })
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/[a-z]/, { message: 'Password must contain lowercase letters' })
    .regex(/[A-Z]/, { message: 'Password must contain uppercase letters' })
    .regex(/[0-9]/, { message: 'Password must contain numbers' })
    .regex(/[^A-Za-z0-9]/, { message: 'Password must contain special characters' }),
  confirmPassword: z
    .string()
    .min(1, { message: '' })
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"], // This will show the error on confirmPassword field
});