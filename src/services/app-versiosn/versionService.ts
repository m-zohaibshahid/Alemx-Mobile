import { Platform, Alert, Linking } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { getAppVersion } from 'services/user';

const iOS_APP_STORE_URL = 'https://apps.apple.com/us/app/alemx/id6618150854';
const ANDROID_PACKAGE_NAME = 'com.alemxapp';

const currentVersion = DeviceInfo.getVersion();

export const checkAppVersion = async () => {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';

  try {
    const res = await getAppVersion(platform);
    console.log('[APP UPDATE] Backend response:', res);
    if (res?.success && res?.data) return res.data;
    return null;
  } catch (err) {
    console.error('[APP UPDATE] Version check failed:', err);
    return null;
  }
};

export const enforceForceUpdate = (data: any) => {

  // Bypass force update in development mode
  if (__DEV__) return false;

  if (data?.min_supported_version <= currentVersion) return false;

  const url =
    Platform.OS === 'ios'
      ? iOS_APP_STORE_URL
      : `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_NAME}`;

  console.log('[APP UPDATE] Showing update alert');

  Alert.alert(
    'Update Required',
    'A new version of the app is available. Please update to continue.',
    [
      {
        text: 'Update',
        onPress: () => {
          console.log('[APP UPDATE] Redirecting to store');
          Linking.openURL(url);
        },
      },
    ],
    { cancelable: false }
  );

  return true;
};
