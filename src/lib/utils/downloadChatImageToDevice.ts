import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { ensureChatMediaDownloadDirectory, getChatMediaDownloadDirectory } from 'lib/storage/chatMediaVisibilityStorage';
import { getMediaPath, setMediaPath } from 'lib/storage/chatMediaCacheStorage';
import { getMediaDownloadUrl } from 'services/chat/media';

export interface DownloadChatImageOptions {
  /** Display or source URL (http/https or file://). If file:// and already in target dir, treated as already saved. */
  url?: string;
  /** Media ID from the message attachment; used to resolve download URL when url is missing/expired and to cache path. */
  mediaId?: string;
}

export interface DownloadChatImageResult {
  success: boolean;
  /** Set when file was already saved (file:// in target dir or cached). */
  alreadySaved?: boolean;
  /** Local file path after successful download. */
  localPath?: string;
  error?: string;
}

const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif'];

function getExtensionFromUrl(url: string): string {
  try {
    const path = url.split('?')[0];
    const ext = path.split('.').pop()?.toLowerCase();
    if (ext && IMAGE_EXTENSIONS.includes(ext)) return ext;
  } catch {
    // ignore
  }
  return 'jpg';
}

function safeFileName(mediaId: string | undefined, url: string | undefined): string {
  const ext = url ? getExtensionFromUrl(url) : 'jpg';
  const base = mediaId ? `image_${mediaId}` : `image_${Date.now()}`;
  return `${base}.${ext}`.replace(/[^a-zA-Z0-9._-]/g, '_');
}

/**
 * Resolves the URL to use for downloading. Prefers http(s) url; falls back to getMediaDownloadUrl(mediaId).
 */
async function resolveDownloadUrl(options: DownloadChatImageOptions): Promise<string> {
  const { url, mediaId } = options;
  if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
    return url;
  }
  if (mediaId) {
    const { download_url } = await getMediaDownloadUrl(mediaId);
    return download_url;
  }
  throw new Error('Content not available');
}

/**
 * Download a chat message image to the Alemx folder (or app cache when "save to gallery" is off).
 * Caches the local path by mediaId so future opens use the local file.
 */
export async function downloadChatImageToDevice(
  options: DownloadChatImageOptions
): Promise<DownloadChatImageResult> {
  const { url, mediaId } = options;

  try {
    const baseDir = await ensureChatMediaDownloadDirectory();
    const targetDir = getChatMediaDownloadDirectory();

    // Already saved: displayed from cache or file:// under target dir
    if (url && (url.startsWith('file://') || (!url.startsWith('http') && url.includes('/')))) {
      const path = url.replace('file://', '');
      if (path.startsWith(targetDir) || (mediaId && getMediaPath(mediaId))) {
        return { success: true, alreadySaved: true, localPath: path.startsWith(targetDir) ? path : getMediaPath(mediaId!) ?? undefined };
      }
    }

    const downloadUrl = await resolveDownloadUrl(options);
    const fileName = safeFileName(mediaId, downloadUrl);
    const localPath = `${baseDir}/${fileName}`;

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

    return { success: true, localPath: fileUri };
  } catch (err: any) {
    if (err?.status === 403 || err?.message?.includes('restrict_saving_content') || err?.message?.includes('Access denied')) {
      return { success: false, error: 'Saving not allowed for this content' };
    }
    return {
      success: false,
      error: err?.message ?? 'Download failed',
    };
  }
}
