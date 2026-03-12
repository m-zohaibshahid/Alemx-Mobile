import { type z } from 'zod';
import { emailSchema } from 'lib/validations/email';

export type CheckResetPasswordFormData = z.infer<typeof emailSchema>;