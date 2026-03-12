import { z } from 'zod';

export const codeSchema = z.object({
  code: z.string(),
});

export const otpCodeSchema = z.object({
  codeArray: z.array(codeSchema),
});
