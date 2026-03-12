import type { NotificationType } from 'types/base/Notification';
import type { BaseApiResponse } from 'types/common/BaseApiResponse';


export type GetNotificationsResponse = BaseApiResponse<{
  notifications: NotificationType[];
  last_key: string;
  unread_count?: number;
}>;
