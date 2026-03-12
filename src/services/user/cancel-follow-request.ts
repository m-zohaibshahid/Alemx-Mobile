import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';

async function cancelFollowRequest(userId: string) {
  const endpoint = `${UserConfig.cancelFollowRequest}/${userId}/cancel`;
  console.log('📖 API Call: Canceling follow request:', {
    endpoint: endpoint,
    userId: userId,
    timestamp: new Date().toISOString()
  });

  try {
    const response = await client.post(endpoint);
    
    console.log('✅ API Response: Follow request canceled successfully:', {
      success: response.data?.success,
      userId: response.data?.user_id || userId,
      data: response.data,
      timestamp: new Date().toISOString()
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: Failed to cancel follow request:', {
      endpoint: `/user/follow-requests/${userId}/cancel`,
      userId: userId,
      error: error,
      errorMessage: error?.message,
      errorResponse: error?.response?.data,
      statusCode: error?.response?.status,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}

function useCancelFollowRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelFollowRequest,
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.myFollowings] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.myFollowers] });
    }
  });
}

export default useCancelFollowRequest;
