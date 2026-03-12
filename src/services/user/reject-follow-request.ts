import { useMutation, useQueryClient } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

async function rejectFollowRequest(userId: string) {
  const endpoint = `/user/follow-requests/${userId}/reject`;
  console.log('📖 API Call: Rejecting follow request:', {
    endpoint: endpoint,
    userId: userId,
    timestamp: new Date().toISOString()
  });

  try {
    const response = await client.post(endpoint);
    
    console.log('✅ API Response: Follow request rejected successfully:', {
      success: response.data?.success,
      userId: response.data?.user_id || userId,
      data: response.data,
      timestamp: new Date().toISOString()
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: Failed to reject follow request:', {
      endpoint: `/user/follow-requests/${userId}/reject`,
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

function useRejectFollowRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rejectFollowRequest,
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.myFollowings] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.myFollowers] });
    }
  });
}

export default useRejectFollowRequest;

