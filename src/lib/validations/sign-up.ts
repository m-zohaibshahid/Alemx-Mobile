import { z } from 'zod';

export const signUpSchema = z.object({
  email: z
    .string()
    .email('Email is not valid'),
  password: z
    .string()
    .min(5, 'At least 5 characters are required'),
  referral_code: z
    .string()
    .optional(),
  voucher_code: z
    .string()
    .optional(),
});

export const signUpSchemaRequired = z.object({
  email: z
    .string()
    .email('Email is not valid'),
  password: z
    .string()
    .min(5, 'At least 5 characters are required'),
  referral_code: z
    .string()
    .optional(),
  voucher_code: z
    .string()
    .min(1, 'Voucher code is required'),
});
