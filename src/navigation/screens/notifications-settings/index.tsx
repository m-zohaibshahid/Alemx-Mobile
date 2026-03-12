import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import NotificationHeader from 'components/notifications/molecules/NotificationHeader';
import NotificationSettings from 'components/notifications/organisms/NotificationSettings';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';

import { useAppToast } from '@app/wallet/common/components/AppToast/useAppToast';

import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';

import useUser from 'store/user';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { User } from 'types/base/User';
import { updateNotificationForElement } from 'services/user/notification-subtype-settings';
import { updateGlobalNotificationSettings } from 'services/user/global-notification-settings';
import { getNotificationStatus } from 'services/user/notification-categories';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { useNotificationCategories, useNotificationPreferences } from 'services/user/use-notification-settings';
import LoadingIndicator from 'components/loading-indicator';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function NotificationsSettingsScreen({ navigation }: ScreenProps) {
  const [notifyMeData, setNotifyMeData] = useState({
    title: 'Notify me about',
    values: [
      {
        title: 'Likes',
        value: true
      },
      {
        title: 'New comments',
        value: true
      },
      {
        title: 'Replies on my comments',
        value: true
      },
      {
        title: 'Somebody mentioned me',
        value: true
      },
      {
        title: 'Reactions to my posts',
        value: true
      },
      {
        title: 'New subscribers',
        value: true
      }
    ]
  });
  const [notifyThroughData, setNotifyThroughData] = useState({
    title: 'Notify through',
    values: [
      {
        title: 'Push messages',
        value: true
      },
      {
        title: 'Email',
        value: true
      }
    ]
  });
  const user = useUser(state => state.user);
  const setUser = useUser(state => state.setUser);
  const { showSuccess, showError } = useAppToast();

  // Use TanStack Query hooks
  const { 
    data: categoriesResponse, 
    isLoading: isLoadingCategories,
    refetch: refetchCategories
  } = useNotificationCategories();
  
  const { 
    data: preferencesResponse, 
    isLoading: isLoadingPreferences,
    refetch: refetchPreferences
  } = useNotificationPreferences();

  const queryClient = useQueryClient();

  // Invalidate + refetch when screen is focused so toggles always show real-time state
  useFocusEffect(
    React.useCallback(() => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notificationCategories] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notificationPreferences] });
      refetchCategories();
      refetchPreferences();
    }, [queryClient, refetchCategories, refetchPreferences])
  );

  useEffect(() => {
      // Update notification settings based on categories API data
      if (categoriesResponse?.success && categoriesResponse.data?.categories) {
        setNotifyMeData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            const enabled = getNotificationStatus(categoriesResponse.data.categories, item.title as any);
            return { ...item, value: enabled };
          })
        }));
      }

      // Update global settings (push/email) from preferences API
      if (preferencesResponse?.success && preferencesResponse.data?.global_settings) {
        setNotifyThroughData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            if (item.title === 'Push messages') {
              return { ...item, value: preferencesResponse.data.global_settings.push_notifications };
            } else if (item.title === 'Email') {
              return { ...item, value: preferencesResponse.data.global_settings.email_notifications };
            }
            return item;
          })
        }));
      }

      // Update user store with the latest data from API
      if (user) {
        const updatedUserData = { ...user };

        // Update notification fields based on categories API response
        if (categoriesResponse?.success && categoriesResponse.data?.categories) {
          notifyMeData.values.forEach((item) => {
            const enabled = getNotificationStatus(categoriesResponse.data.categories, item.title as any);
            const fieldMapping = getNotificationFieldMapping(item.title, enabled);
            Object.assign(updatedUserData, fieldMapping);
          });
        }

        // Update global settings from preferences API
        if (preferencesResponse?.success && preferencesResponse.data?.global_settings) {
          updatedUserData.notify_push_messages = preferencesResponse.data.global_settings.push_notifications;
          updatedUserData.notify_email = preferencesResponse.data.global_settings.email_notifications;
        }

        setUser(updatedUserData);
      }
  }, [categoriesResponse, preferencesResponse, user?.user_id]);

  const isLoading = isLoadingCategories || isLoadingPreferences;

  // Fallback to user data if API fails or is loading
  useEffect(() => {
      if (user && !isLoading && (!categoriesResponse || !preferencesResponse)) {
        setNotifyMeData(prevState => ({
          ...prevState,
          values: prevState.values.map((item) => {
            switch (item.title) {
              case 'Likes':
                return { ...item, value: user.notify_likes || false };
              case 'New comments':
                return { ...item, value: user.notify_comment_on_my_post || false };
              case 'Replies on my comments':
                return { ...item, value: user.notify_reply_to_my_comment || false };
              case 'Somebody mentioned me':
                return { ...item, value: user.notify_mention || false };
              case 'Reactions to my posts':
                return { ...item, value: user.notify_reaction_on_my_post || false };
              case 'New subscribers':
                return { ...item, value: user.notify_new_sub || false };
              default:
                return item;
            }
          })
        }));
      }
  }, [user, isLoading, categoriesResponse, preferencesResponse]);

  async function toggleMeNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      showError('User not available. Please try again.');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyMeData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      showError('Notification setting not found. Please try again.');
      return;
    }

    const newValue = !currentNotification.value;
    const previousValue = currentNotification.value;

    // Optimistically update UI first for better UX
    setNotifyMeData(prevState => {
      const updatedValues = prevState.values.map(notification => {
        if (notification.title === notificationTitle) {
          return { ...notification, value: newValue };
        }
        return notification;
      });
      return { ...prevState, values: updatedValues };
    });

    try {
      // Make API call to update the specific notification setting
      await updateNotificationForElement(user.user_id, notificationTitle, newValue);

      // Update user store to persist settings across navigation
      setUser({
        ...(user as User),
        ...getNotificationFieldMapping(notificationTitle, newValue)
      });

      showSuccess(`${notificationTitle} notification ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('Error updating notification setting:', error);

      // Revert the toggle state on error
      setNotifyMeData(prevState => {
        const revertedValues = prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: previousValue };
          }
          return notification;
        });
        return { ...prevState, values: revertedValues };
      });

      // Provide user-friendly error messages
      if (error?.response?.status === 409) {
        showError('Unable to update setting. Please try again.');
      } else if (error?.response?.status >= 500) {
        showError('Server temporarily unavailable. Please try again later.');
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        showError('Please check your internet connection and try again.');
      } else if (error?.message?.includes('transaction') || error?.message?.includes('Row was updated')) {
        // Handle database transaction conflicts silently
        showSuccess('Setting updated. Please refresh if needed.');
      } else {
        showError('Unable to update setting. Please try again.');
      }
    }
  }

  async function toggleThroughNotification(notificationTitle: string) {
    if (!user?.user_id) {
      console.error('User ID not available');
      showError('User not available. Please try again.');
      return;
    }

    // Find the current notification to get its new value
    const currentNotification = notifyThroughData.values.find(n => n.title === notificationTitle);
    if (!currentNotification) {
      console.error('Notification not found:', notificationTitle);
      showError('Notification setting not found. Please try again.');
      return;
    }

    const newValue = !currentNotification.value;
    const previousValue = currentNotification.value;

    // Optimistically update UI first for better UX
    setNotifyThroughData(prevState => {
      const updatedState = {
        ...prevState,
        values: prevState.values.map(notification => {
          if (notification.title === notificationTitle) {
            return { ...notification, value: newValue };
          }
          return notification;
        })
      };
      return updatedState;
    });

    try {
      let updateData = {};

      if (notificationTitle === 'Push messages') {
        updateData = { push_notifications: newValue };
      } else if (notificationTitle === 'Email') {
        updateData = { email_notifications: newValue };
      }

      // Make the API call
      const response = await updateGlobalNotificationSettings(updateData);
      console.log('Global settings update response:', response);

      // Update user store to persist settings across navigation
      const fieldMapping: Record<string, any> = {};
      if (notificationTitle === 'Push messages') {
        fieldMapping.notify_push_messages = newValue;
      } else if (notificationTitle === 'Email') {
        fieldMapping.notify_email = newValue;
      }

      setUser({
        ...(user as User),
        ...fieldMapping
      });

      showSuccess(`${notificationTitle} ${newValue ? 'enabled' : 'disabled'}`);
    } catch (error: any) {
      console.error('Error updating notification setting:', error);

      // Revert the toggle state on error
      setNotifyThroughData(prevState => {
        const revertedState = {
          ...prevState,
          values: prevState.values.map(notification => {
            if (notification.title === notificationTitle) {
              return { ...notification, value: previousValue };
            }
            return notification;
          })
        };
        return revertedState;
      });

      // Provide user-friendly error messages
      if (error?.response?.status === 409) {
        showError('Unable to update setting. Please try again.');
      } else if (error?.response?.status >= 500) {
        showError('Server temporarily unavailable. Please try again later.');
      } else if (error?.code === 'NETWORK_ERROR' || !error?.response) {
        showError('Please check your internet connection and try again.');
      } else if (error?.message?.includes('transaction') || error?.message?.includes('Row was updated')) {
        // Handle database transaction conflicts silently
        showSuccess('Setting updated. Please refresh if needed.');
      } else {
        showError('Unable to update setting. Please try again.');
      }
    }
  }

  // Helper function to map notification titles to user field names
  function getNotificationFieldMapping(notificationTitle: string, value: boolean) {
    const mapping: Record<string, any> = {};

    switch (notificationTitle) {
      case 'Likes':
        mapping.notify_likes = value;
        break;
      case 'New comments':
        mapping.notify_comment_on_my_post = value;
        break;
      case 'Replies on my comments':
        mapping.notify_reply_to_my_comment = value;
        break;
      case 'Somebody mentioned me':
        mapping.notify_mention = value;
        break;
      case 'Reactions to my posts':
        mapping.notify_reaction_on_my_post = value;
        break;
      case 'New subscribers':
        mapping.notify_new_sub = value;
        break;
    }

    return mapping;
  }

  // No need for separate user data loading since we're using API data
  return (
    <View className="flex-1 bg-[#181A2A]">
      <NotificationHeader showSettingsIcon={false} />
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <LoadingIndicator />
        </View>
      ) : (
        <NotificationSettings />
      )}
    </View>
  );
}

export default NotificationsSettingsScreen;