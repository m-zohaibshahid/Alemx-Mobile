import { MMKV } from 'react-native-mmkv';

const STORAGE_ID = 'wallet-settings';
const STORAGE_KEY = 'wallet_settings';

const storage = new MMKV({ id: STORAGE_ID });

export function saveWalletSettingsToStorage(settings: any[]): void {
  try {
    storage.set(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    // Non-fatal: log and continue
    // eslint-disable-next-line no-console
    console.warn('[walletSettings] Failed to persist:', e);
  }
}

export function getWalletSettingsFromStorage(): any[] | null {
  try {
    const raw = storage.getString(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

export function clearWalletSettingsStorage(): void {
  try {
    storage.delete(STORAGE_KEY);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[walletSettings] Failed to clear:', e);
  }
}
