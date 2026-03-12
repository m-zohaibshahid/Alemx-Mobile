import { type z } from 'zod';
import { changePasswordSchema } from 'lib/validations/change-password';

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
