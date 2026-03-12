// stores/useAppConfig.ts
import { create } from 'zustand';
import { getAppConfigs } from '../services/user';


export type AppConfigData = {
  appEnabled: boolean;
  maintenanceMode: boolean;
  forceUpdate: boolean;
  minSupportedVersion: string;
  comingSoonPage: boolean;
  paymentsEnabled: boolean;
  walletEnabled: boolean;
  adsEnabled: boolean;
  messengerEnabled: boolean;
  pushNotificationsEnabled: boolean;
  voucherRequired: boolean;
};

type AppConfigState = {
  configs: AppConfigData | null;
  loading: boolean;
  error: string | null;
};

type AppConfigActions = {
  fetchConfigs: () => Promise<void>;
  resetConfigs: () => void;
};

type AppConfigStore = AppConfigState & AppConfigActions;


const useAppConfig = create<AppConfigStore>((set) => ({
  configs: null,
  loading: false,
  error: null,

  fetchConfigs: async () => {
    set({ loading: true, error: null });
    console.log('useAppConfig-----');
    try {
      const response = await getAppConfigs(); // { success: true, data: {...} }
      console.log('App Configs fetched:', response);
      set({
        configs: response.data,
        loading: false,
      });
    } catch (err: any) {
      console.error('Error fetching app configs:', err);
      set({
        loading: false,
        error: err?.response?.data?.message || 'Failed to load app config',
      });
    }
  },

  resetConfigs: () =>
    set({
      configs: null,
      loading: false,
      error: null,
    }),
}));

export default useAppConfig;
