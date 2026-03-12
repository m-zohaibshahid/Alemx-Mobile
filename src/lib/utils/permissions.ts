import { PermissionsAndroid, Platform } from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  openSettings,
  request,
  requestMultiple
} from 'react-native-permissions';
import { IS_ANDROID } from 'lib/constants/platform';

export async function requestMicrophonePermission() {
  try {
    const grants = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE!,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE!,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
    ]);

    console.log('write external storage', grants);

    if (
      grants['android.permission.WRITE_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      grants['android.permission.READ_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      grants['android.permission.RECORD_AUDIO'] ===
        PermissionsAndroid.RESULTS.GRANTED
    ) {
      console.log('Permissions granted');
    } else {
      console.log('All required permissions not granted');
      return;
    }
  } catch (err) {
    console.warn(err);
    return;
  }
}

export async function checkFileReadPermission() {
  const isAndroid13 = IS_ANDROID && Number(Platform.Version) >= 33;

  if (IS_ANDROID) {
    try {
      const grants = await PermissionsAndroid.requestMultiple(
        isAndroid13
          ? [
              PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
              PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO!,
            ]
          : [
              PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE!,
              PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE!,
              PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
            ]
      );

      console.warn('write external storage', grants);

      if (
        isAndroid13
          ? grants['android.permission.RECORD_AUDIO'] ===
            PermissionsAndroid.RESULTS.GRANTED
          : grants['android.permission.WRITE_EXTERNAL_STORAGE'] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.READ_EXTERNAL_STORAGE'] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.RECORD_AUDIO'] ===
              PermissionsAndroid.RESULTS.GRANTED
      ) {
        console.log('permissions granted');
      } else {
        console.log('All required permissions not granted');

        return;
      }
    } catch (err) {
      console.log(err);
      return;
    }
  }
}

export const requestStoragePermission = async () => {
  switch (true) {
    case Platform.OS === 'ios':
      const iosPermission = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      if (
        iosPermission === RESULTS.GRANTED ||
        iosPermission === RESULTS.LIMITED
      ) {
        return RESULTS.GRANTED;
      }
      break;
    case Platform.OS === 'android' && Platform.Version <= 32: // Android Version 32 and below
      return await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
    default:
      const androidPermissions = await requestMultiple([
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
        PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
      ]); // Android Version 33 and above
      if (
        androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] ===
          RESULTS.GRANTED ||
        androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_VIDEO] ===
          RESULTS.GRANTED
      ) {
        return RESULTS.GRANTED;
      } else if (
        androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] ===
          RESULTS.BLOCKED ||
        androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_VIDEO] ===
          RESULTS.BLOCKED
      ) {
        return RESULTS.BLOCKED;
      } else {
        return RESULTS.DENIED;
      }
  }
};

export const requestMicroPhonePermission = async () => {
  return request(
    Platform.OS === 'android'
      ? PERMISSIONS.ANDROID.RECORD_AUDIO
      : PERMISSIONS.IOS.MICROPHONE
  );
};

/**
 * Request permission to write chat media to the Alemx folder (Downloads/Alemx on Android).
 * Call when Media visibility is Default or Yes so the app can save media to device storage.
 * Returns true if permission granted or not required (e.g. iOS app sandbox); false if denied.
 */
export async function requestGalleryWritePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true; // iOS: DocumentDirectory/Alemx does not require photo permission
  }
  try {
    const apiLevel = Number(Platform.Version);
    if (apiLevel >= 33) {
      return true; // Android 13+: writing to DownloadDirectoryPath often allowed without WRITE_EXTERNAL_STORAGE
    }
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Storage Permission',
        message: 'Allow Alemx to save chat media to the Alemx folder in your storage.',
        buttonPositive: 'OK',
        buttonNegative: 'Cancel',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn('Gallery write permission error:', err);
    return false;
  }
}

export const audioRecordPermission = async () => {
  const mic_permission = true;
  const storage_permission = true;
  const micpermission = await requestMicroPhonePermission();
  const imageReadPermission = await requestStoragePermission();
  if (micpermission === 'granted' && imageReadPermission === 'granted') {
    return 'granted';
  } else if (mic_permission || storage_permission) {
    openSettings();
  } else if (micpermission === RESULTS.BLOCKED) {
  } else if (imageReadPermission === RESULTS.BLOCKED) {
  }
};
