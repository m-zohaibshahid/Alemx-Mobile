import { create } from 'zustand';
import { getWalletSettingsFromStorage, saveWalletSettingsToStorage } from '../lib/storage/walletSettingsStorage';

export type WalletSettingId = 'balance' | 'assets';

export type WalletSetting = {
  id: WalletSettingId;
  isChecked: boolean;
  title: string;
  subTitle: string;
};

export type WalletSettingsState = {
  settings: WalletSetting[];
  setSettings: (s: WalletSetting[]) => void;
  toggleSetting: (id: WalletSettingId) => void;
};

export const useWalletSettingsStore = create<WalletSettingsState>((set, get) => {
  const persisted = getWalletSettingsFromStorage();
  const defaultSettings: WalletSetting[] = [
    {
      id: 'balance',
      isChecked: true,
      title: 'Hide coins <1 USD',
      subTitle: 'All balances that are less than 1 dollar will be hidden.',
    },
    {
      id: 'assets',
      isChecked: false,
      title: 'Show asset networks',
      subTitle: 'Assets will show which networks they are divided into.',
    },
  ];

  const initial = Array.isArray(persisted) && persisted.length ? persisted : defaultSettings;

  return {
    settings: initial,
    setSettings: (s) => {
      set({ settings: s });
      try {
        saveWalletSettingsToStorage(s);
      } catch (e) {
        // swallow: storage helper already logs
      }
    },
    toggleSetting: (id) => {
      const next = get().settings.map((item) => (item.id === id ? { ...item, isChecked: !item.isChecked } : item));
      set({ settings: next });
      try {
        saveWalletSettingsToStorage(next);
      } catch (e) {
        // swallow
      }
    },
  };
});
