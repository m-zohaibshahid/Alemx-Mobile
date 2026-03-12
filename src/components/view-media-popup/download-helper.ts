import RNFS from 'react-native-fs';
import { Platform, PermissionsAndroid } from 'react-native';

interface DownloadCallbacks {
  onProgress?: (progress: number) => void;
  onSuccess?: (fileName: string) => void;
  onError?: (error: string) => void;
}

export async function downloadFile(url: string, callbacks?: DownloadCallbacks) {
  const { onProgress, onSuccess, onError } = callbacks || {};
  
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your storage to download files.',
          buttonPositive: 'OK'
        }
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        onError?.('Storage permission denied');
        return;
      }
    }
    const urlParts = url.split('/');
    const rawName = urlParts[urlParts.length - 1];
    const fileName = rawName ? rawName.split('?')[0] : `download_${Date.now()}.mp4`;

    const destPath = Platform.OS === 'android'
      ? `${RNFS.DownloadDirectoryPath}/${fileName}`
      : `${RNFS.DocumentDirectoryPath}/${fileName}`;
    try {
      const exists = await RNFS.exists(destPath);
      if (exists) {
        await RNFS.unlink(destPath);
      }
    } catch (err) {
      console.warn('Error checking/removing existing file:', err);
    }
    const downloadOptions = {
      fromUrl: url,
      toFile: destPath,
      progress: (res: { bytesWritten: number, contentLength: number }) => {
        const progress = (res.bytesWritten / res.contentLength) * 100;
        onProgress?.(progress);
      },
      begin: (res: { statusCode: number, contentLength: number }) => {
        if (res.statusCode !== 200) {
          throw new Error(`Download failed with status ${res.statusCode}`);
        }
      }
    };
    const result = await RNFS.downloadFile(downloadOptions).promise;

    if (result.statusCode === 200) {
      const fileInfo = await RNFS.stat(destPath);
      if (fileInfo.size > 0 && fileName) {
        onSuccess?.(fileName);
      } else if (!fileName) {
        throw new Error('Failed to determine filename');
      } else {
        throw new Error('Downloaded file is empty');
      }
    } else {
      throw new Error(`Download failed with status ${result.statusCode}`);
    }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Download failed. Please try again.';
    console.warn('Download error:', err);
    onError?.(errorMessage);
  }
}