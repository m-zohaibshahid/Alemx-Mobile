import { z } from 'zod';
import type { Asset } from 'react-native-image-picker';

export const fillProfileSchema = z.object({
  nickname: z
    .string()
    .min(1, { message: 'Nickname is required' })
    .max(25, { message: 'Must be less than 25 characters' }),
  firstname: z
    .string()
    .min(1, { message: 'First name is required' })
    .max(25, { message: 'Must be less than 25 characters' }),
  lastname: z
    .string()
    .min(1, { message: 'Last name is required' })
    .max(25, { message: 'Must be less than 25 characters' }),
  gender: z
    .union([z.literal('male'), z.literal('female')])
    .refine((val) => val === 'male' || val === 'female', {
      message: 'Gender is required'
    }),
  birthdate: z
    .date({
      required_error: 'Date of birth is required',
      invalid_type_error: 'Please select a valid date'
    })
    .refine((date) => {
      const age = new Date().getFullYear() - date.getFullYear();
      const monthDiff = new Date().getMonth() - date.getMonth();
      const dayDiff = new Date().getDate() - date.getDate();
      const adjustedAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
      return adjustedAge >= 18;
    }, {
      message: 'You must be at least 18 years old'
    }),
  profile_photo: z
    .custom<Asset>((val) => {
      if (!val || typeof val !== 'object') return false;
      return 'uri' in val && typeof val.uri === 'string' && val.uri.length > 0;
    }, {
      message: 'Profile photo is required'
    })
});
