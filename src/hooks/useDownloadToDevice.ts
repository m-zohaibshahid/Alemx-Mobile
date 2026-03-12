import { useState, useCallback, useRef } from 'react';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import RNFS from 'react-native-fs';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { showSuccessToast, showErrorToast } from 'lib/utils/toast';

export interface DownloadOptions {
  url: string;
  fileName?: string;
  onProgress?: (progress: number) => void;
  onSuccess?: (filePath: string) => void;
  onError?: (error: string) => void;
  showToast?: boolean;
  customPath?: string;
}

export interface DownloadState {
  isDownloading: boolean;
  progress: number;
  error: string | null;
}

export function useDownloadToDevice() {
  const [downloadState, setDownloadState] = useState<DownloadState>({
    isDownloading: false,
    progress: 0,
    error: null,
  });

  const downloadJobIdRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastProgressValueRef = useRef<number>(0);
  const lastProgressTimeRef = useRef<number>(0);
  const isCancelledRef = useRef<boolean>(false);
  const currentDestPathRef = useRef<string | null>(null);
  const downloadGenerationRef = useRef<number>(0);
  const cancelledGenerationRef = useRef<number>(-1);

  const requestStoragePermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true; // iOS doesn't need explicit permission for DocumentDirectory
    }

    try {
      // For Android 13+ (API 33+), we might not need WRITE_EXTERNAL_STORAGE
      if (Platform.Version >= 33) {
        return true;
      }

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission',
          message: 'App needs access to your storage to download files.',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        }
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Permission request error:', err);
      return false;
    }
  }, []);

  const getDownloadPath = useCallback((fileName: string, customPath?: string): string => {
    if (customPath) {
      return customPath;
    }

    if (Platform.OS === 'android') {
      return `${RNFS.DownloadDirectoryPath}/${fileName}`;
    } else {
      return `${RNFS.DocumentDirectoryPath}/${fileName}`;
    }
  }, []);

  const generateFileName = useCallback((url: string, customFileName?: string): string => {
    if (customFileName) {
      return customFileName;
    }

    const urlParts = url.split('/');
    const rawName = urlParts[urlParts.length - 1] || `download_${Date.now()}`;
    const fileName = String(rawName).split('?')[0];
    
    // Ensure file has extension
    if (!fileName.includes('.')) {
      const extension = url.includes('.mp4') ? '.mp4' : 
                       url.includes('.jpg') || url.includes('.jpeg') ? '.jpg' :
                       url.includes('.png') ? '.png' : '.mp4';
      return `${fileName}${extension}`;
    }
    
    return fileName;
  }, []);

  const download = useCallback(async (options: DownloadOptions): Promise<string | null> => {
    const {
      url,
      fileName,
      onProgress,
      onSuccess,
      onError,
      showToast = true,
      customPath,
    } = options;

    const myGeneration = downloadGenerationRef.current + 1;
    downloadGenerationRef.current = myGeneration;
    isCancelledRef.current = false;

    try {
      // Reset state
      setDownloadState({
        isDownloading: true,
        progress: 0,
        error: null,
      });

      // Request permission
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        const errorMsg = 'Storage permission denied';
        setDownloadState({
          isDownloading: false,
          progress: 0,
          error: errorMsg,
        });
        if (showToast) {
          showErrorToast(errorMsg);
        }
        onError?.(errorMsg);
        return null;
      }

      // Generate file name and path
      const finalFileName = generateFileName(url, fileName);
      const destPath = getDownloadPath(finalFileName, customPath);

      currentDestPathRef.current = destPath;

      // Check if file exists and remove it
      try {
        const exists = await RNFS.exists(destPath);
        if (exists) {
          await RNFS.unlink(destPath);
        }
      } catch (err) {
        console.warn('Error checking/removing existing file:', err);
      }

      // Create abort controller for cancellation
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      // Start download
      const downloadResult = await RNFS.downloadFile({
        fromUrl: url,
        toFile: destPath,
        begin: (res) => {
          console.log('📥 Download started:', {
            jobId: res.jobId,
            contentLength: res.contentLength,
            fileName: finalFileName,
          });
          if (Platform.OS === 'android' && res.jobId) {
            downloadJobIdRef.current = res.jobId;
          }
        },
        progress: (res) => {
          const progress = res.contentLength > 0 
            ? (res.bytesWritten / res.contentLength) * 100 
            : 0;
          
          // Throttle progress updates to prevent excessive re-renders
          const roundedProgress = Math.round(progress);
          const now = Date.now();
          const progressDiff = Math.abs(roundedProgress - lastProgressValueRef.current);
          const timeDiff = now - lastProgressTimeRef.current;
          
          if (progressDiff >= 1 || timeDiff >= 200) {
            lastProgressValueRef.current = roundedProgress;
            lastProgressTimeRef.current = now;
            
            setDownloadState(prev => ({
              ...prev,
              progress: Math.min(roundedProgress, 100),
            }));
            
            onProgress?.(roundedProgress);
          }
        },
        discretionary: true,
        background: true,
        connectionTimeout: 15000, // 15 seconds
        readTimeout: 15000,
      }).promise;

      // Check if download was successful
      if (downloadResult.statusCode === 200) {
        // Skip and delete file if this download was cancelled or superseded:
        // - cancel sets currentDestPathRef = null, so ref !== destPath
        // - generation check as backup
        const stillActive =
          currentDestPathRef.current === destPath &&
          myGeneration !== cancelledGenerationRef.current;

        if (!stillActive) {
          try {
            if (await RNFS.exists(destPath)) await RNFS.unlink(destPath);
          } catch (_) {}
          setDownloadState({ isDownloading: false, progress: 0, error: null });
          return null;
        }

        // Verify file exists
        const fileExists = await RNFS.exists(destPath);
        if (!fileExists) {
          throw new Error('Downloaded file not found');
        }

        console.log('✅ Download completed:', {
          filePath: destPath,
          fileName: finalFileName,
        });

        // iOS: Save to Photos gallery only when caller did not provide onSuccess (caller will save in onSuccess to avoid double save)
        if (Platform.OS === 'ios' && !onSuccess) {
          try {
            const ext = finalFileName.split('.').pop()?.toLowerCase();
            const type = ext === 'mp4' || ext === 'mov' ? 'video' : 'photo';
            
            // On iOS, sometimes the path needs file:// prefix for CameraRoll 
            const iosSavePath = destPath.startsWith('/') ? `file://${destPath}` : destPath;
            await CameraRoll.save(iosSavePath, { type });
            console.log('✅ Saved to iOS Gallery');
          } catch (e) {
            console.error('Error saving to iOS Photos:', e);
            // Don't throw here, as the file is still downloaded on device
          }
        }

        setDownloadState({
          isDownloading: false,
          progress: 100,
          error: null,
        });

        onSuccess?.(destPath);
        return destPath;
      } else {
        throw new Error(`Download failed with status ${downloadResult.statusCode}`);
      }
    } catch (err: any) {
      if (myGeneration === cancelledGenerationRef.current) {
        setDownloadState({ isDownloading: false, progress: 0, error: null });
        return null;
      }
      const errorMsg = err?.message || 'Download failed';
      console.error('❌ Download error:', errorMsg, err);

      setDownloadState({
        isDownloading: false,
        progress: 0,
        error: errorMsg,
      });

      if (showToast) {
        showErrorToast(errorMsg);
      }

      onError?.(errorMsg);
      return null;
    } finally {
      downloadJobIdRef.current = null;
      abortControllerRef.current = null;
      currentDestPathRef.current = null;
    }
  }, [requestStoragePermission, generateFileName, getDownloadPath]);

  const cancelDownload = useCallback(async () => {
    isCancelledRef.current = true;
    cancelledGenerationRef.current = downloadGenerationRef.current;

    try {
      // RNFS.stopDownload on Android can cause app crash; skip it and rely on generation + ref
      // so when the download promise resolves we skip onSuccess and delete the file.
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      const pathToDelete = currentDestPathRef.current;
      currentDestPathRef.current = null;
      downloadJobIdRef.current = null;

      if (pathToDelete && Platform.OS === 'android') {
        try {
          if (await RNFS.exists(pathToDelete)) await RNFS.unlink(pathToDelete);
        } catch (_) {}
      }

      setDownloadState({
        isDownloading: false,
        progress: 0,
        error: null,
      });

      console.log('🛑 Download cancelled');
    } catch (err) {
      console.error('Error cancelling download:', err);
      setDownloadState({
        isDownloading: false,
        progress: 0,
        error: null,
      });
    }
  }, []);

  const resetState = useCallback(() => {
    setDownloadState({
      isDownloading: false,
      progress: 0,
      error: null,
    });
    downloadJobIdRef.current = null;
    abortControllerRef.current = null;
    lastProgressValueRef.current = 0;
    lastProgressTimeRef.current = 0;
    currentDestPathRef.current = null;
    // Do NOT reset isCancelledRef or cancelledGenerationRef: cancel calls resetState and the
    // download promise may resolve later. Next download() gets a new generation and sets isCancelledRef = false.
  }, []);

  return {
    download,
    cancelDownload,
    resetState,
    downloadState,
    isDownloading: downloadState.isDownloading,
    progress: downloadState.progress,
    error: downloadState.error,
  };
}
