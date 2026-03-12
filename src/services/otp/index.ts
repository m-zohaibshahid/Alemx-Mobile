import OTPConfig from './config';
import { OTPRequestParams } from 'types/services/otp';
import client from 'lib/utils/client'


export async function sendOTP(data: OTPRequestParams):Promise<{status: string}> {
  try {
    console.log('Sending OTP with data:', data);
    const res = await client.post(`${OTPConfig.otp}`, data);
    return res.data;
  } catch (error: any) {
    console.error('Error sending OTP:', error);
    throw error || 'Failed to send OTP';
  }
}
