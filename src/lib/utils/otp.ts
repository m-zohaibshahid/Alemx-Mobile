import type { OTPCode } from 'types/form/otp';


const otpCodeLength = 4;
const codeDefaultValue = { code: '' };
export const codeArrayDefaultValues = Array(otpCodeLength).fill(codeDefaultValue) as OTPCode[];
