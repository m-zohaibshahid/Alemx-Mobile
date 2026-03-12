import { z } from 'zod';

export const mediaFileSchema = z.object({
  id: z.string(),
  uri: z.string().url(),
  fileName: z.string().optional(),
  fileSize: z.number().optional(),
  width: z.number(),
  height: z.number(),
  type: z.string().optional(),
  brightness: z.number().optional(),
  contrast: z.number().optional(),
  saturation: z.number().optional(),
  sharpness: z.number().optional(),
  blur: z.number().optional(),
  rotation: z.number().optional(),
  shadow: z.number().optional(),
  colorHue: z.number().optional()
});
