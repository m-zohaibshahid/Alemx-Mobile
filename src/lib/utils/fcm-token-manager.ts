import { getFCMToken } from './fcm-messaging';
import { secureStorage } from 'lib/storage/secure';
import AuthConfig from 'lib/config/auth';

const FCM_TOKEN_KEY = 'fcm_token';

export async function getStoredFCMToken(): Promise<string | null> {
  return secureStorage.getString(FCM_TOKEN_KEY) || null;
}

export async function storeFCMToken(token: string): Promise<void> {
  secureStorage.set(FCM_TOKEN_KEY, token);
}

export async function clearFCMToken(): Promise<void> {
  secureStorage.set(FCM_TOKEN_KEY, '');
}

export async function getOrGenerateFCMToken(): Promise<string | null> {
  try {
    // First, try to get stored token
    let fcmToken = await getStoredFCMToken();
    console.log('🔍 Stored FCM Token:', fcmToken ? 'Found' : 'Not found');
    
    // If no stored token, generate a new one
    if (!fcmToken) {
      console.log('🔄 Generating new FCM Token...');
      fcmToken = await getFCMToken();
      if (fcmToken) {
        console.log('💾 Storing new FCM Token:', fcmToken);
        await storeFCMToken(fcmToken);
      }
    } else {
      console.log('♻️ Using existing FCM Token:', fcmToken);
    }
    
    return fcmToken;
  } catch (error) {
    console.error('❌ Error getting FCM token:', error);
    return null;
  }
}

export async function refreshFCMToken(): Promise<string | null> {
  try {
    const newToken = await getFCMToken();
    if (newToken) {
      await storeFCMToken(newToken);
      return newToken;
    }
    return null;
  } catch (error) {
    console.error('Error refreshing FCM token:', error);
    return null;
  }
}
