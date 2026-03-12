import { type z } from 'zod';
import { signUpSchema } from 'lib/validations/sign-up';

export type SignUpFormData = z.infer<typeof signUpSchema>;
