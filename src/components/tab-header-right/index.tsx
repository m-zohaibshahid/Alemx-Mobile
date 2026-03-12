import React from 'react';
import { View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import useNotifications from 'services/notification/use-notifications';
import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';
import type { RootStackScreenProps } from 'types/navigation';
import SearchIcon from 'assets/svgs/search.svg';
import type { GetNotificationsResponse } from 'types/services/notification';
import type { NotificationType } from 'types/base/Notification';
import NotificationIcon from 'assets/svgs/notification.svg';

function TabHeaderRight() {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  
  const { data } = useNotifications();
  
  // Use unread_count from API if available, otherwise count from loaded pages
  // We prioritize the count from the first page response as it should represent global state
  const unreadCount = data?.pages[0]?.data?.unread_count ?? 
    data?.pages.flatMap((p: GetNotificationsResponse) => p.data.notifications).filter((n: NotificationType) => !n.read).length ?? 0;

  function handleAvatarPress() {
    navigation.navigate('MyProfile', {
      screen: 'Profile',
      params: { sentContactEmail: false }
    });
  }

  function handleSearchPress() {
    navigation.navigate('UsersSearch');
  }

  function handleNotificationPress() {
    navigation.navigate('Notifications');
  }

  return (
    <>
      <IconButton onPress={handleSearchPress}>
        <SearchIcon color='white' />
      </IconButton>
      <View>
        <IconButton className='mx-3.5' onPress={handleNotificationPress}>
          <NotificationIcon />
        </IconButton>
        {unreadCount > 0 && (
          <View 
            className="absolute top-0 right-2 bg-red rounded-full min-w-[18px] h-4 items-center justify-center px-1 border border-[#181A2A]"
            style={{ pointerEvents: 'none' }}
          >
            <Text className="text-white text-[9px] font-bold">
              {unreadCount > 99 ? '99+' : unreadCount}
            </Text>
          </View>
        )}
      </View>
      <IconButton onPress={handleAvatarPress}>
        <UserAvatar
          source={{ uri: user?.profile_photo }}
          category={user?.category!}
        />
      </IconButton>
    </>
  );
}

export default TabHeaderRight;
