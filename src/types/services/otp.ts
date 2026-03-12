import type { OtpPurpose } from 'types/enums/OtpPurpose';

export type OTPRequestParams = {
  purpose: OtpPurpose;
  user_id?: string;
  identity?: string;
  contact_type?: 'email';
};
