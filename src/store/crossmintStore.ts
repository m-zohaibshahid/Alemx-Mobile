import { create } from "zustand";
interface WalletLogoutState {
  logoutInProgress: boolean;
  setLogoutInProgress: (val: boolean) => void;
}

const useWalletLogoutStore = create<WalletLogoutState>((set) => ({
  logoutInProgress: false,
  setLogoutInProgress: (val: boolean) => set({ logoutInProgress: val }),
}));

export default useWalletLogoutStore;
