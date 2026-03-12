import client from 'lib/utils/client'
import { UserConfig } from './config'

export interface CheckResetPasswordRequest {
  identity: string // email
}

export interface CheckResetPasswordResponse {
  success: boolean
  message: string
  data?: {
    user_id: string
    otp: {
      created: number
      otp_channel: string
      otp_code: string
      pk: string
      purpose: string
      sent_to: string
      sk: string
      ttl: number
    }
  }
}
export interface VerifyCurrentPasswordResponse {
    success: boolean
    message: string
    data?: any
  }
  

export interface OTPRequestParams {
  identity: string
}


export interface OTPResponse {
  success: boolean
  data: OTPResponseData
}
export interface VerifyOTPRequestParams {
  otp_code: string;
  user_id: string;
}

export interface VerifyOTPResponse {
  success: boolean
  data: VerifyOTPResponseData
}

export interface VerifyOTPResponseData {
  reset_token: string
}


export interface OTPResponseData {
  user_id: string
  otp: Otp
}

export interface Otp {
  pk: string
  sk: string
  purpose: string
  otp_code: string
  otp_channel: string
  sent_to: string
  created: number
  ttl: number
}

// Step 2: Get OTP for forgot password
export const getOTP = async (request: OTPRequestParams): Promise<OTPResponse> => {
  try {
    console.log('📤 Requesting change password OTP for:', request.identity);
    
    const response = await client.post(`${UserConfig.checkResetPassword}`, request);
    
    console.log('✅ Change password OTP requested successfully');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error getting change password OTP:', {
      status: error?.response?.status,
      error: error?.response?.data?.error,
      message: error?.response?.data?.message,
      data: error?.response?.data
    });
    throw error;
  }
}
export const verifyOTP = async (requestParams: VerifyOTPRequestParams): Promise<VerifyOTPResponse> => {
  try {
    console.log('🔐 Verifying change password OTP with data:', {
      user_id: requestParams.user_id,
      otp_code: requestParams.otp_code ? '***' : 'missing'
    });
    
    const response = await client.post(`${UserConfig.verifyResetPassword}`, requestParams);
    
    console.log('✅ Change password OTP verification successful');
    return response.data;
  } catch (error: any) {
    console.error('❌ Error verifying change password OTP:', {
      status: error?.response?.status,
      error: error?.response?.data?.error,
      message: error?.response?.data?.message,
      data: error?.response?.data
    });
    throw error;
  }
}

// New API endpoint for change password
export interface ChangePasswordRequest {
  user_id: string;
  new_password: string;
  reset_token: string;
}

export interface ChangePasswordResponse {
  success: boolean;
}

export const changePassword = async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
  const response = await client.post('/user/reset-password', data);
  return response.data;
}
