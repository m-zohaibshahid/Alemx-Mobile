import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import Notification from 'navigation/screens/notifications/notification';
import type { NotificationType } from 'types/base/Notification';


interface Props {
  selectedNotifications: string[];
  notifications: NotificationType[];
  handleSelectedNotifications: (id: string) => void;
}

function NotificationsList({
  notifications,
  selectedNotifications,
  handleSelectedNotifications,
}: Props) {

  const renderNotification = useCallback(({ item }: { item: NotificationType}) => (
    <Notification
      notification={item}
      selected={selectedNotifications.includes(item.id)}
      handleSelectedNotifications={() => handleSelectedNotifications(item.id)}
    />
  ), [selectedNotifications]);

  return (
    <View className='flex-1 border-t border-t-brdr-primary-dm'>
      <FlashList
        data={notifications}
        renderItem={renderNotification}
        estimatedItemSize={86}
        extraData={selectedNotifications}
        bounces={false}
      />
    </View>
  );
}

export default NotificationsList;
