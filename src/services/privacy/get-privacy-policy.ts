import client from 'lib/utils/client';

export interface PrivacyPolicyResponse {
  data: {
    content: string; // HTML content from API
    last_updated?: string;
  };
}

/**
 * Get privacy policy content from /settings/privacy-policy endpoint
 * @returns Promise with privacy policy HTML data
 */
export const getPrivacyPolicy = async (): Promise<PrivacyPolicyResponse> => {
  try {
    console.log('🔍 Fetching privacy policy from API...');
    const response = await client.get('/settings/privacy-policy');
    console.log('📄 Privacy Policy API Response:', response.data);
    console.log('📄 Response Status:', response.status);
    console.log('📄 Response Headers:', response.headers);
    return response.data as PrivacyPolicyResponse;
  } catch (error) {
    console.error('❌ Error fetching privacy policy:', error);
    console.error('❌ Error details:', error.response?.data);
    throw error;
  }
};
