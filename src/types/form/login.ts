import { type z } from 'zod';
import { loginSchema } from 'lib/validations/login';

export type LoginFormData = z.infer<typeof loginSchema>;
