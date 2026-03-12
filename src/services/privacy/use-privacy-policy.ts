import { useQuery } from '@tanstack/react-query';
import { getPrivacyPolicy } from './get-privacy-policy';

export const PRIVACY_POLICY_QUERY_KEY = ['privacyPolicy'];

/**
 * Hook to fetch privacy policy content
 */
export const usePrivacyPolicy = () => {
  return useQuery({
    queryKey: PRIVACY_POLICY_QUERY_KEY,
    queryFn: getPrivacyPolicy,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
};
