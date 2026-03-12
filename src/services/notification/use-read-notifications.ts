import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


async function readNotifications(ids: string[]) {
  console.log('📖 API Call: Marking notifications as read:', {
    endpoint: NotificationConfig.read,
    notificationIds: ids,
    count: ids.length,
    timestamp: new Date().toISOString()
  });

  try {
    const response = await client.post(NotificationConfig.read, {
    ids,
  });

    console.log('✅ API Response: Notifications marked as read successfully:', {
      success: response.data?.success,
      data: response.data?.data,
      markedIds: response.data?.data?.ids || ids,
      timestamp: new Date().toISOString()
    });

    return response.data;
  } catch (error: any) {
    console.error('❌ API Error: Failed to mark notifications as read:', {
      endpoint: NotificationConfig.read,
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

function useReadNotifications() {
  return useMutation({
    mutationFn: readNotifications,
  });
}

export default useReadNotifications;
