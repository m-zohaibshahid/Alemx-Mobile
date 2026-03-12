import { MMKV } from 'react-native-mmkv';

const RECENT_FILES_KEY = 'recently_sent_files_by_chat';

/** Same shape as RecentFileItem in chatSlice – avoid importing to prevent circular deps */
export type RecentFileItemStored = {
  id: string;
  fileName: string;
  fileSize: number;
  fileUrl: string;
  sentAt: number;
  type?: 'image' | 'video' | 'file';
  mimeType?: string;
};

const storage = new MMKV({ id: 'recently-sent-files' });

export function getRecentlySentFilesFromStorage(): Record<string, RecentFileItemStored[]> {
  try {
    const raw = storage.getString(RECENT_FILES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, RecentFileItemStored[]>;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveRecentlySentFilesToStorage(data: Record<string, RecentFileItemStored[]>): void {
  try {
    storage.set(RECENT_FILES_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('[recentlySentFiles] Failed to persist:', e);
  }
}
