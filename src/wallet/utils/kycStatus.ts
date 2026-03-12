import { kycStatus } from '@app/wallet/WalletApi';
import useUser from 'store/user';

export interface KycStatusResponse {
  success: boolean;
  status: string;
  tier: number;
  message: string;
}

/**
 * Fetches KYC status from API and updates the user store
 * @returns KYC status response or null if failed
 */
export async function fetchKycStatus(): Promise<KycStatusResponse | null> {
  try {
    console.log('🔍 Fetching KYC status from API...');
    const response = await kycStatus();
    
    if (response?.success && response?.status) {
      // Update user store with KYC status
      const { updateUserField } = useUser.getState();
      updateUserField('kyc_status', response.status);
      console.log('✅ KYC status updated in user store:', response.status);
      
      return response as KycStatusResponse;
    }
    
    return null;
  } catch (error: any) {
    console.error('❌ Error fetching KYC status:', {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
    });

    const errorCode =
      error?.response?.data?.error ||
      error?.data?.error ||
      error?.error;

    // Special case: Striga user account not created yet
    if (errorCode === 'StrigaUserAccountNotCreated') {
      return {
        success: false,
        status: '',
        tier: 0,
        message: errorCode,
      };
    }

    return null;
  }
}

/**
 * Checks if KYC is approved based on the status
 * @param status - KYC status string
 * @returns true if approved
 */
export function isKycApproved(status: string | null | undefined): boolean {
  if (!status) return false;
  const lowerStatus = status.toLowerCase();
  return lowerStatus === 'approved' || lowerStatus === 'active';
}
