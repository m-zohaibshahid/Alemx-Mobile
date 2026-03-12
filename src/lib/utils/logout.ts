import { GoogleSignin } from '@react-native-google-signin/google-signin';
import messaging from '@react-native-firebase/messaging';
import * as Keychain from 'react-native-keychain';

import { logout as logoutApi } from 'services/user';
import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { clearFCMToken } from 'lib/utils/fcm-token-manager';
import { secureStorage } from 'lib/storage/secure';
import { StorageConfig } from 'lib/config/storage';
import { clearChatCacheStorage } from 'lib/storage/chatCacheStorage';
import { clearChatMediaCacheStorage } from 'lib/storage/chatMediaCacheStorage';
import { getChatMediaVisibility } from 'lib/storage/chatMediaVisibilityStorage';
import { queryClient } from 'lib/utils/query-client';
import { wait } from 'lib/utils/wait';
import store from '@store/redux/store';

export async function performCompleteLogout(): Promise<{
  success: boolean;
  errors: string[];
}> {
  const errors: string[] = [];

  console.log('🔄 Starting complete logout process...');

  try {
    console.log('📡 Calling logout API...');
    await logoutApi();
    console.log('✅ Logout API successful');
  } catch (apiError) {
    console.log('⚠️ API logout failed, continuing with local cleanup:', apiError);
    errors.push('API logout failed');
  }

  try {
    console.log('🔍 Checking Google Sign-in status...');
    const currentUser = await GoogleSignin.getCurrentUser();
    if (currentUser) {
      console.log('🔄 Clearing Google credentials...');
      await clearGoogleCredentials();
      console.log('✅ Google credentials cleared');
    }
  } catch (googleError) {
    console.log('⚠️ Google Sign-in cleanup failed:', googleError);
    errors.push('Google cleanup failed');
  }

  try {
    console.log('🔑 Clearing user credentials...');
    clearUserCredentials();
    console.log('✅ User credentials cleared');
  } catch (credError) {
    console.log('⚠️ Failed to clear credentials:', credError);
    errors.push('Credentials clear failed');
  }

  try {
    console.log('📱 Clearing Firebase messaging token...');
    await messaging().deleteToken();
    console.log('✅ Firebase messaging token deleted');
  } catch (messagingError) {
    console.log('⚠️ Firebase messaging token deletion failed:', messagingError);
    errors.push('Firebase token delete failed');
  }

  try {
    console.log('🔔 Clearing FCM token...');
    await clearFCMToken();
    console.log('✅ FCM token cleared');
  } catch (fcmError) {
    console.log('⚠️ FCM token clear failed:', fcmError);
    errors.push('FCM token clear failed');
  }

  try {
    clearChatCacheStorage();
    const mediaVisibility = getChatMediaVisibility();
    if (mediaVisibility !== 'yes' && mediaVisibility !== 'default') {
      clearChatMediaCacheStorage();
    } else {
      console.log('💬 Skipping media cache clear (media saved to gallery)');
    }
    console.log('✅ Chat and media caches cleared');
  } catch (chatCacheError) {
    errors.push('Chat cache clear failed');
  }

  try {
    console.log('📦 Clearing Redux state...');
    store.dispatch({ type: 'clearState' });
    console.log('✅ Redux state cleared');
  } catch (reduxError) {
    console.log('⚠️ Redux state clear failed:', reduxError);
    errors.push('Redux clear failed');
  }

  try {
    console.log('🗑️ Clearing React Query cache...');
    queryClient.clear();
    console.log('✅ React Query cache cleared');
  } catch (queryError) {
    console.log('⚠️ React Query cache clear failed:', queryError);
    errors.push('Query cache clear failed');
  }

  try {
    console.log('💾 Clearing secure storage...');
    Object.values(StorageConfig).forEach(key => {
      try {
        secureStorage.delete(key);
      } catch (e) {
        console.log(`⚠️ Failed to delete storage key: ${key}`, e);
      }
    });
    console.log('✅ Secure storage cleared');
  } catch (storageError) {
    console.log('⚠️ Secure storage clear failed:', storageError);
    errors.push('Storage clear failed');
  }

  try {
    console.log('🔐 Clearing Keychain...');
    await Keychain.resetGenericPassword();
    console.log('✅ Keychain cleared');
  } catch (keychainError) {
    console.log('⚠️ Keychain clear failed:', keychainError);
    errors.push('Keychain clear failed');
  }

  console.log('🎉 Logout process completed');
  if (errors.length > 0) {
    console.log('⚠️ Logout completed with errors:', errors);
  }

  return {
    success: errors.length === 0,
    errors,
  };
}

export function resetZustandStores() {
  try {
    console.log('🔄 Resetting Zustand stores...');

    import('@store/user').then(({ default: useUser }) => {
      useUser.getState().setUser(null);
    });

    import('@store/link').then(({ default: useFieldLinkAuth }) => {
      useFieldLinkAuth.getState().clearFieldLinkAuth();
    });

    import('@store/deeplink').then(({ default: useDeeplinkStore }) => {
      useDeeplinkStore.getState().consumeDeeplink();
    });

    import('@store/is-refetch-story').then(({ default: useRefetchStory }) => {
      useRefetchStory.setState({ isRefetchStory: false });
    });

    import('@store/is-refetch-feed-stories').then(({ default: useRefetchFeedStories }) => {
      useRefetchFeedStories.setState({ isRefetchFeedStories: false });
    });

    console.log('✅ Zustand stores reset');
  } catch (error) {
    console.log('⚠️ Error resetting Zustand stores:', error);
  }
}
