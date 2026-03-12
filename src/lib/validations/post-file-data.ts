import { z } from 'zod';

export const postFileDataSchema = z.object({
  id: z.string(),
  uri: z.string().url(),
  fileName: z.string(),
  fileSize: z.number(),
  width: z.number(),
  height: z.number(),
  type: z.string()
});
