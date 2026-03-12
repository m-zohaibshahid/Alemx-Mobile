import { type z } from 'zod';
import { editProfileSchema } from 'lib/validations/edit-profile';

export type EditProfileFormData = z.infer<typeof editProfileSchema>;
