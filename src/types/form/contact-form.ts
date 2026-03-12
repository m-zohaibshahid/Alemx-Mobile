import { type z } from 'zod';
import { contactFormSchema } from 'lib/validations/contact-form';

export type ContactFormData = z.infer<typeof contactFormSchema>;
