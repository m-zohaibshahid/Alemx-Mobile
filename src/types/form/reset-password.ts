import { type z } from 'zod';
import { resetPasswordSchema } from 'lib/validations/reset-password';

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
