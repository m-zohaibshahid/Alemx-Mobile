import { Linking, PermissionsAndroid } from 'react-native';
import { getApiLevel } from 'react-native-device-info';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

import { IS_ANDROID, IS_IOS } from 'lib/constants/platform';
import { trackListener } from 'lib/utils/memory-monitor';
import { queryClient } from './query-client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { navigationRef } from 'lib/utils/navigation';

export async function requestNotificationPermission() {
  if (IS_IOS) {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    return enabled;
  }

  if (IS_ANDROID) {
    const apiLevel = await getApiLevel();
    if (apiLevel < 32) return true;
    const res = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    return res === 'granted';
  }

  return false;
}

export async function getFCMToken() {
  return await messaging().getToken();
}
function navigateWhenReady(screenName: string, params?: object) {
  return new Promise<void>((resolve) => {
    if (navigationRef.isReady()) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: screenName, params }],
      });
      resolve();
    } else {
      const checkReady = setInterval(() => {
        if (navigationRef.isReady()) {
          clearInterval(checkReady);
          navigationRef.reset({
            index: 0,
            routes: [{ name: screenName, params }],
          });
          resolve();
        }
      }, 100);
    
      setTimeout(() => {
        clearInterval(checkReady);
        resolve();
      }, 3000);
    }
  });
}

async function handleNotificationUrl(url?: string) {
  if (!url || typeof url !== 'string') return;

  try {
    if (url.startsWith('/')) {
      const path = url.replace(/^\/+/, '');

      if (path === 'wallet') {
        await navigateWhenReady('BottomTabs', { screen: 'WalletStack' });
        return;
      }

      const deep = `alemx://${path}`;
      Linking.openURL(deep).catch(() => {});
      return;
    }

    Linking.openURL(url).catch(() => {});
  } catch (err) {
    console.error('Error handling notification press URL:', err);
  }
}

export function setupNotificationHandlers() {
  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      const url = detail.notification?.data?.url;
      handleNotificationUrl(url);
    }
  });
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const url = detail.notification?.data?.url;

      if (url) {
        if (url.startsWith('/')) {
          const path = url.replace(/^\/+/, '');
          Linking.openURL(`alemx://${path}`).catch(() => {});
        } else {
          Linking.openURL(url).catch(() => {});
        }
      }
    }
  });

  if (__DEV__) {
    trackListener('notifee', 'add');
    console.log('✅ [FCM] Notifee event handler registered');
  }
}


export async function checkInitialNotification() {
  const initialNotification = await notifee.getInitialNotification();
  
  if (initialNotification) {
    console.log('[Debug] App opened from KILLED state via Notifee');
    const url = initialNotification.notification?.data?.url;
    await handleNotificationUrl(url);
    return; 
  }
  const message = await messaging().getInitialNotification();
  
  if (message) {
    console.log('[Debug] App opened from KILLED state via FCM');
    const url = message.data?.url;
    await handleNotificationUrl(url);
  }
}

export function listenForNotificationOpen() {
  return messaging().onNotificationOpenedApp(message => {
    console.log('[Debug] App opened from BACKGROUND state via FCM');
    const url = message.data?.url;
    if (url) {
      handleNotificationUrl(url);
    }
  });
}

export function listenForegroundNotifications() {
  const unsubscribe = messaging().onMessage(async remoteMessage => {
    try {
      await notifee.requestPermission();

      const channelId = await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
      });

      await notifee.displayNotification({
        title: remoteMessage.notification?.title,
        body: remoteMessage.notification?.body,
        data: remoteMessage.data, 
        android: {
          channelId,
          importance: AndroidImportance.HIGH,
          colorized: true,
          pressAction: {
            id: 'default',
          },
          smallIcon: 'ic_small_icon',
        },
      });

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.notifications] });
    } catch (error) {
      console.error('❌ Error handling foreground notification:', error);
    }
  });

  if (__DEV__) {
    trackListener('fcm', 'add');
  }

  return () => {
    unsubscribe();
    if (__DEV__) {
      trackListener('fcm', 'remove');
    }
  };
}

export function listenForTokenRefresh(onTokenRefresh: (token: string) => void) {
  return messaging().onTokenRefresh(async token => {
    console.log('FCM Token refreshed:', token);
    onTokenRefresh(token);
  });
}

export function handleBackgroundNotifications() {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    return Promise.resolve();
  });
}