import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function removeNotifications(ids: string[]) {
  console.log('🗑️ API Call: Removing notifications:', {
    endpoint: NotificationConfig.remove,
    notificationIds: ids,
    count: ids.length,
    timestamp: new Date().toISOString()
  });

  try {
    const response = await client.delete(NotificationConfig.remove, {
      data: {
        ids,
      },
    });

    console.log('✅ API Response: Notifications removed successfully:', {
      success: response.data?.success,
      data: response.data?.data,
      removedIds: response.data?.data?.ids || ids,
      timestamp: new Date().toISOString()
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: Failed to remove notifications:', {
      endpoint: NotificationConfig.remove,
      notificationIds: ids,
      error: error,
      errorMessage: error?.message,
      errorResponse: error?.response?.data,
      statusCode: error?.response?.status,
      timestamp: new Date().toISOString()
    });
    throw error;
  }
}

function useRemoveNotifications() {
  return useMutation({
    mutationFn: removeNotifications,
  });
}

export default useRemoveNotifications;
