import { type z } from 'zod';
import { codeSchema, otpCodeSchema } from 'lib/validations/otp';

export type OTPCode = z.infer<typeof codeSchema>;
export type OTPFormData = z.infer<typeof otpCodeSchema>;
