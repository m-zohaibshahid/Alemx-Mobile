import React from 'react';
import StaticNotifications from 'components/notifications/organisms/StaticNotifications';

/*
import {
  useMemo,
  useState,
  useCallback,
} from 'react';
import { TouchableWithoutFeedback, View } from 'react-native';
import { AnimatePresence } from 'moti';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import NotificationsList from './list';
import useToggle from 'hooks/useToggle';
import Checkbox from 'components/checkbox';
import IconButton from 'components/icon-button';
import FadedView from 'components/moti/faded-view';
import ScreenHeader from 'components/screen-header';
import NotificationsHeaderMenu from './header-menu';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import useNotifications from 'services/notification/use-notifications';
import DotsIcon from 'assets/svgs/dots-vertical.svg';
import NoNotificationIcon from 'assets/svgs/no-notification.svg';
*/

function NotificationsScreen() {
  return <StaticNotifications />;

  /*
  const insets = useSafeAreaInsets();
  const { data, error, isLoading } = useNotifications();

  const [allSelected, toggleAllSelected] = useToggle(false);
  const [headerMenuOpen, toggleHeaderMenuOpen] = useToggle(false);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);

  const notifications = useMemo(() => {
    return data?.pages.map(i => i?.data?.notifications).flat();
  }, [data]);

  const hasNotifications = useMemo(() => {
    if (!notifications) return false;
  
    return notifications.length > 0;
  }, [notifications]);

  const handleSelectedNotifications = useCallback((selectedId: string) => {
    if (allSelected) {
      toggleAllSelected();
    }

    setSelectedNotifications(previousNotifications => {
      const alreadyInList = previousNotifications.includes(selectedId);
      const newList = alreadyInList ? previousNotifications.filter(id => id != selectedId) : [...previousNotifications, selectedId];

      return newList;
    });
  }, [allSelected]);

  const handleClearSelectedNotifications = useCallback(() => {
    setSelectedNotifications([]);
  }, []);

  function handlePressOutside() {
    if (headerMenuOpen) {
      toggleHeaderMenuOpen();
    }
  }

  function handleCheckAll() {
    if (allSelected) {
      handleClearSelectedNotifications();
      toggleAllSelected();

      return;
    }

    const notificationIds = notifications?.map(not => not.id);

    if (notificationIds && notificationIds.length > 0) {
      setSelectedNotifications(notificationIds);
      toggleAllSelected();
    }
  }

  return (
    <TouchableWithoutFeedback onPress={handlePressOutside}>
      <SafeAreaView className='flex-1 relative' edges={['bottom']}>
        {isLoading && <LoadingModal />}
        <ScreenHeader
          title='Notifications'
          rightElement={
            <View className='flex-row items-center'>
              <IconButton onPress={toggleHeaderMenuOpen}>
                <DotsIcon />
              </IconButton>
              {!isLoading && notifications && notifications.length > 0 && (
                <Checkbox
                  onPress={handleCheckAll}
                  disabled={!hasNotifications}
                  checked={allSelected}
                  className='ml-2' 
                />
              )}
            </View>
          }
        />
        <AnimatePresence exitBeforeEnter>
          {headerMenuOpen && (
            <FadedView
              className='absolute right-16 z-50'
              style={{ top: 20 + insets.top }}
              transition={{ duration: 300 }}
            >
              <NotificationsHeaderMenu
                hasNotifications={hasNotifications}
                selectedNotifications={selectedNotifications}
                toggleHeaderMenuOpen={toggleHeaderMenuOpen}
                handleClearSelectedNotifications={handleClearSelectedNotifications}
              />
            </FadedView>
          )}
        </AnimatePresence>
        <View className='flex-1'>
          {!isLoading && notifications?.length === 0 && (
            <View className='flex-1 items-center justify-center'>
              <FadedView className='items-center justify-center'>
                <NoNotificationIcon />
                <Caption className='text-sm font-int-regular mt-3'>
                  You have no notifications
                </Caption>
              </FadedView>
            </View>
          )}
          {!isLoading && notifications && notifications.length > 0 && (
            <>
              <NotificationsList
                notifications={notifications}
                selectedNotifications={selectedNotifications}
                handleSelectedNotifications={handleSelectedNotifications}
              />
            </>
          )}
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
  */
}

export default NotificationsScreen;
