import { useState, useEffect } from 'react';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';

export const useFileSystemCache = (remoteUrl: string | null) => {
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [isCaching, setIsCaching] = useState(false);

  useEffect(() => {
    // ✅ Handle null, undefined, or empty string
    if (!remoteUrl || remoteUrl.trim() === '') {
      setLocalUri(null);
      setIsCaching(false);
      return;
    }

    const cacheImage = async () => {
      setIsCaching(true);
      try {
        // Create a safe filename from the URL
        const fileName = remoteUrl.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const localPath = `${RNFS.CachesDirectoryPath}/${fileName}`;
        
        // Check if file already exists
        const exists = await RNFS.exists(localPath);

        if (exists) {
          // File already cached, use it immediately
          setLocalUri(`file://${localPath}`);
          setIsCaching(false);
        } else {
          // Download and cache the file
          await RNFS.downloadFile({
            fromUrl: remoteUrl,
            toFile: localPath,
          }).promise;
          
          // Verify file was downloaded successfully
          const downloaded = await RNFS.exists(localPath);
          if (downloaded) {
            setLocalUri(`file://${localPath}`);
          } else {
            throw new Error('File download verification failed');
          }
          setIsCaching(false);
        }
      } catch (error) {
        console.error('Failed to cache image for Skia:', error);
        // Fallback to remote URL if caching fails (Skia can still load it, just won't be cached)
        setLocalUri(remoteUrl);
        setIsCaching(false);
      }
    };

    cacheImage();
  }, [remoteUrl]);

  return localUri;
};