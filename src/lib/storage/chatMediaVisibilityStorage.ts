import { Platform } from 'react-native';
import { MMKV } from 'react-native-mmkv';
import RNFS from 'react-native-fs';

const VISIBILITY_KEY = 'chat_media_visibility';
const storage = new MMKV({ id: 'chat-media-visibility' });

export type ChatMediaVisibility = 'default' | 'yes' | 'no';

const APP_CACHE_MEDIA_DIR = `${RNFS.CachesDirectoryPath}/chat_media`;

function getAlemxDir(): string {
  if (Platform.OS === 'android') {
    return `${RNFS.DownloadDirectoryPath}/Alemx`;
  }
  return `${RNFS.DocumentDirectoryPath}/Alemx`;
}

export function getChatMediaVisibility(): ChatMediaVisibility {
  try {
    const value = storage.getString(VISIBILITY_KEY);
    if (value === 'default' || value === 'yes' || value === 'no') return value;
  } catch {
    // ignore
  }
  return 'default';
}

export function setChatMediaVisibility(value: ChatMediaVisibility): void {
  try {
    storage.set(VISIBILITY_KEY, value);
  } catch (e) {
    console.warn('[chatMediaVisibility] Failed to set:', e);
  }
}

export function shouldSaveMediaToGallery(): boolean {
  const v = getChatMediaVisibility();
  return v === 'default' || v === 'yes';
}

/**
 * Returns the base directory where chat media (images, videos, documents) should be saved.
 * When "save to gallery" is on: Alemx folder in phone storage (Downloads/Alemx on Android).
 * Otherwise: app cache only.
 */
export function getChatMediaDownloadDirectory(): string {
  return shouldSaveMediaToGallery() ? getAlemxDir() : APP_CACHE_MEDIA_DIR;
}

/** Ensures the media download directory exists; returns the directory path. */
export async function ensureChatMediaDownloadDirectory(): Promise<string> {
  const dir = getChatMediaDownloadDirectory();
  const exists = await RNFS.exists(dir);
  if (!exists) {
    await RNFS.mkdir(dir);
  }
  return dir;
}
