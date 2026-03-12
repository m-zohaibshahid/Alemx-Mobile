import { z } from 'zod';
import type { Asset } from 'react-native-image-picker';

export const editProfileSchema = z.object({
  nickname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  firstname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  lastname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  gender: z.enum(['male', 'female'], { required_error: 'Gender is required' }),
  birthdate: z.date({
    required_error: 'Birthdate is required'
  }),
  profile_photo: z.union([z.custom<Asset>(), z.string(), z.null()]).optional(),
  wallpaper: z.union([z.custom<Asset>(), z.string(), z.null()]).optional()
});