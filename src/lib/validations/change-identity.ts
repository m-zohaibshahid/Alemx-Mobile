import { z } from 'zod';

export const changeIdentitySchema = z.object({
  new_identity: z
    .string()
    .email('Email is not valid'),
});
