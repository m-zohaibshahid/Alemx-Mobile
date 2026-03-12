import { useCallback, useRef } from 'react';
import RNFS from 'react-native-fs';

export function useStoryVideo() {
  const preloadedVideoMap = useRef<Record<string, string>>({});
  const isPreloadingVideoRef = useRef<Record<string, boolean>>({});

  const preloadVideo = useCallback(async (sourceUrl: string | undefined) => {
    if (!sourceUrl) return;
    try {
      if (preloadedVideoMap.current[sourceUrl]) return;
      if (isPreloadingVideoRef.current[sourceUrl]) return;
      isPreloadingVideoRef.current[sourceUrl] = true;

      if (sourceUrl.startsWith('file://') || sourceUrl.startsWith('/')) {
        preloadedVideoMap.current[sourceUrl] = sourceUrl;
        isPreloadingVideoRef.current[sourceUrl] = false;
        return;
      }

      const filename = `${Date.now()}_${(sourceUrl.split('/').pop() || 'video')}`;
      const dest = `${RNFS.TemporaryDirectoryPath}/${filename}`;

      const exists = await RNFS.exists(dest);
      if (!exists) {
        await RNFS.downloadFile({ fromUrl: sourceUrl, toFile: dest }).promise;
      }
      preloadedVideoMap.current[sourceUrl] = dest;
    } catch (err) {
      console.log('preloadVideo error', err);
    } finally {
      isPreloadingVideoRef.current[sourceUrl] = false;
    }
  }, []);

  return { preloadVideo };
}

