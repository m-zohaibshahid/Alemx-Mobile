import client from 'lib/utils/client';
import { UserConfig } from './config';

export type NotificationType = 'stories' | 'posts' | 'reels';

interface NotificationSettingPayload {
  user_id: string;
  notification_type: NotificationType;
  enabled: boolean;
}

export async function updateNotificationSetting(payload: NotificationSettingPayload) {
  const response = await client.post(`${UserConfig.updateNotificationSettings}`, payload);
  return response.data;
}

// Helper function to get proper notification type string
export function getNotificationTypeValue(type: NotificationType): string {
  const notificationTypes = {
    stories: 'stories',
    posts: 'posts',
    reels: 'reels'
  };
  return notificationTypes[type];
}
