import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { getFeatureNotifyStatus, subscribeFeatureNotify } from 'wallet/WalletApi';

export type FeatureNotifyStatus = {
  subscribed: boolean;
  feature: string;
  region: string | null;
};

/**
 * Hook to check current subscription status for a feature
 */
export function useFeatureNotifyStatus(feature: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.featureNotify, feature],
    queryFn: () => getFeatureNotifyStatus(feature),
    enabled: !!feature,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2
  });
}

/**
 * Hook to subscribe/unsubscribe to feature notifications
 */
export function useSubscribeFeatureNotify() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ feature, region }: { feature: string; region?: string }) =>
      subscribeFeatureNotify(feature, region),
    onSuccess: (data, variables) => {
      // Update the cache with the new subscription status
      queryClient.setQueryData<FeatureNotifyStatus>(
        [QUERY_KEYS.featureNotify, variables.feature],
        data
      );
      // Invalidate to refetch if needed
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.featureNotify, variables.feature]
      });
    },
    onError: (error) => {
      console.error('Failed to subscribe to feature notify:', error);
    }
  });
}
