import { useMutation } from '@tanstack/react-query'
import { 
  changePassword,
  getOTP,
  OTPRequestParams,
  verifyOTP,
  VerifyOTPRequestParams,
  type ChangePasswordRequest,
} from './change-password';
import { OTPRequestParams as OTPRequestParamsWithPurpose } from 'types/services/otp';
import { sendOTP } from 'services/otp';
import { deleteAccount, restoreAccount } from '.';

// Hook to get OTP for forgot password
export const useGetOTP = () => {
  return useMutation({
    mutationFn: (request: OTPRequestParams) => getOTP(request),
    onError: (error) => {
      console.error('Failed to get forgot password OTP:', error)
    }
  });
}

export const useGetOTPWithPurpose = () => {
  return useMutation({
    mutationFn: (request: OTPRequestParamsWithPurpose) => sendOTP(request),
    onError: (error) => {
      console.error('Failed to get OTP:', error)
    }
  });
}

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: (otp_code: string) => deleteAccount(otp_code),
    onError: (error) => {
      console.error('Failed to Delete Account:', error)
    }
  });
}

export const useRestoreAccount = () => {
  return useMutation({
    mutationFn: () => restoreAccount(),
    onError: (error) => {
      console.error('Failed to Restore Account:', error)
    }
  });
}

export const useVerifyOTP = () => {
  return useMutation({
    mutationFn: (request: VerifyOTPRequestParams) => verifyOTP(request),
    onError: (error) => {
      console.error('Failed to verify OTP:', error)
    }
  });
}

// Hook to change password with current password, new password, and OTP
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (request: ChangePasswordRequest) => changePassword(request),
    onError: (error) => {
      console.error('Failed to change password:', error)
    }
  })
}
