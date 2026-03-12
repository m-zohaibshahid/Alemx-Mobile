import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import {
  shouldSaveMediaToGallery,
  ensureChatMediaDownloadDirectory,
} from 'lib/storage/chatMediaVisibilityStorage';
import { getMediaPath, setMediaPath } from 'lib/storage/chatMediaCacheStorage';
import { getMediaDownloadUrl } from 'services/chat/media';

export interface DownloadReceivedFileOptions {
  url?: string;
  fileName: string;
  mimeType?: string;
  mediaId?: string;
}

export interface DownloadReceivedFileResult {
  success: boolean;
  error?: string;
}

async function resolveFileDownloadUrl(options: DownloadReceivedFileOptions): Promise<string> {
  const { url, mediaId } = options;
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
    return url;
  }
  if (mediaId) {
    const { download_url } = await getMediaDownloadUrl(mediaId);
    return download_url;
  }
  throw new Error('No URL or mediaId to download');
}

/**
 * Download a received file message to the Alemx folder (or DocumentDirectory when "save to gallery" is off).
 * Matches openPdfOrDocument destination logic. Caches path by mediaId for later open.
 * Used for auto-download of received FILE messages (receiver only).
 */
export async function downloadReceivedFileToDevice(
  options: DownloadReceivedFileOptions
): Promise<DownloadReceivedFileResult> {
  const { fileName, mediaId } = options;

  try {
    if (mediaId) {
      const cached = getMediaPath(mediaId);
      if (cached) {
        const path = cached.replace('file://', '');
        const exists = await RNFS.exists(path);
        if (exists) {
          return { success: true };
        }
      }
    }

    const downloadUrl = await resolveFileDownloadUrl(options);
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_') || `doc_${Date.now()}`;
    const baseDir = shouldSaveMediaToGallery()
      ? await ensureChatMediaDownloadDirectory()
      : RNFS.DocumentDirectoryPath;
    const localPath = `${baseDir}/${safeName}`;

    const { statusCode } = await RNFS.downloadFile({
      fromUrl: downloadUrl,
      toFile: localPath,
    }).promise;

    if (statusCode !== 200 && statusCode !== 201) {
      return { success: false, error: `Download failed with status ${statusCode}` };
    }

    const fileUri = Platform.OS === 'android' ? localPath : `file://${localPath}`;
    if (mediaId) {
      setMediaPath(mediaId, fileUri);
    }

    return { success: true };
  } catch (err: any) {
    if (err?.status === 403 || err?.message?.includes('restrict_saving_content') || err?.message?.includes('Access denied')) {
      return { success: false, error: 'Access denied to media' };
    }
    return {
      success: false,
      error: err?.message ?? 'Download failed',
    };
  }
}
