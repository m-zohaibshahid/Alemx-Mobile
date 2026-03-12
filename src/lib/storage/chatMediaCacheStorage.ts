import { MMKV } from 'react-native-mmkv';

const AUDIO_PATHS_KEY = 'chat_audio_paths';
const MEDIA_PATHS_KEY = 'chat_media_paths';
const MAX_AUDIO_ENTRIES = 200;
const MAX_MEDIA_ENTRIES = 500;

const storage = new MMKV({ id: 'chat-media-cache' });

/** messageId -> localPath (file:// or raw path) for audio */
export function getAudioPath(messageId: string): string | null {
  try {
    const raw = storage.getString(AUDIO_PATHS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[messageId] ?? null;
  } catch {
    return null;
  }
}

export function setAudioPath(messageId: string, localPath: string): void {
  try {
    const raw = storage.getString(AUDIO_PATHS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[messageId] = localPath;
    const keys = Object.keys(map);
    if (keys.length > MAX_AUDIO_ENTRIES) {
      keys.slice(0, keys.length - MAX_AUDIO_ENTRIES).forEach((k) => delete map[k]);
    }
    storage.set(AUDIO_PATHS_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('[chatMediaCache] Failed to save audio path:', e);
  }
}

/** Get all persisted audio paths (for rehydration). Keys = messageIds. */
export function getAllAudioPaths(): Record<string, string> {
  try {
    const raw = storage.getString(AUDIO_PATHS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/** mediaId -> localPath for images/videos */
export function getMediaPath(mediaId: string): string | null {
  try {
    const raw = storage.getString(MEDIA_PATHS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[mediaId] ?? null;
  } catch {
    return null;
  }
}

export function setMediaPath(mediaId: string, localPath: string): void {
  try {
    const raw = storage.getString(MEDIA_PATHS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[mediaId] = localPath;
    const keys = Object.keys(map);
    if (keys.length > MAX_MEDIA_ENTRIES) {
      keys.slice(0, keys.length - MAX_MEDIA_ENTRIES).forEach((k) => delete map[k]);
    }
    storage.set(MEDIA_PATHS_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('[chatMediaCache] Failed to save media path:', e);
  }
}

/** Remove a single media path (e.g. when cached file no longer exists). */
export function removeMediaPath(mediaId: string): void {
  try {
    const raw = storage.getString(MEDIA_PATHS_KEY);
    if (!raw) return;
    const map = JSON.parse(raw) as Record<string, string>;
    delete map[mediaId];
    storage.set(MEDIA_PATHS_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('[chatMediaCache] Failed to remove media path:', e);
  }
}

/** Clear all chat media cache (e.g. on logout). */
export function clearChatMediaCacheStorage(): void {
  try {
    storage.delete(AUDIO_PATHS_KEY);
    storage.delete(MEDIA_PATHS_KEY);
  } catch (e) {
    console.warn('[chatMediaCache] Failed to clear:', e);
  }
}
