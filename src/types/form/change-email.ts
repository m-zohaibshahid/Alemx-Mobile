import { type z } from 'zod';
import { changeIdentitySchema } from 'lib/validations/change-identity';

export type ChangeIdentityFormData = z.infer<typeof changeIdentitySchema>;
