import { useState, useCallback, useMemo } from 'react';
import { useDownloadToDevice, DownloadOptions } from './useDownloadToDevice';

export interface DownloadWithProgressOptions extends DownloadOptions {
  thumbnailUrl?: string;
}

/**
 * Hook that combines useDownloadToDevice with progress state.
 * Use this to get all necessary state for showing a custom progress UI.
 */
export function useDownloadToDeviceWithProgress() {
  const {
    download,
    cancelDownload,
    resetState,
    downloadState,
    isDownloading,
    progress,
    error,
  } = useDownloadToDevice();

  const [currentFileName, setCurrentFileName] = useState<string>('');
  const [currentThumbnailUrl, setCurrentThumbnailUrl] = useState<string | undefined>(undefined);

  const downloadWithProgress = useCallback(async (options: DownloadWithProgressOptions) => {
    const fileName = options.fileName || options.url.split('/').pop() || 'file';
    setCurrentFileName(fileName);
    setCurrentThumbnailUrl(options.thumbnailUrl);

    try {
      const result = await download({
        ...options,
        onProgress: (prog) => {
          options.onProgress?.(prog);
        },
      });

      return result;
    } catch (err) {
      throw err;
    }
  }, [download]);

  const handleCancel = useCallback(() => {
    cancelDownload();
    resetState();
  }, [cancelDownload, resetState]);

  const roundedProgress = useMemo(() => Math.round(progress), [progress]);

  return {
    download: downloadWithProgress,
    cancelDownload: handleCancel,
    resetState,
    downloadState,
    isDownloading,
    progress: roundedProgress,
    error,
    currentFileName,
    thumbnailUrl: currentThumbnailUrl,
  };
}
