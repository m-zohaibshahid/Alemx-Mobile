import { create } from 'zustand';

type DeeplinkParams = {
  reelId?: string;
  postId?: string | number;
  userId?: string;
  type: string;
} | null;

type DeeplinkState = {
  pendingDeeplink: DeeplinkParams;
  isLoadingDeeplinkReel: boolean;
  isLoadingDeeplinkPost: boolean;
  setPendingDeeplink: (params: DeeplinkParams) => void;
  setIsLoadingDeeplinkReel: (loading: boolean) => void;
  setIsLoadingDeeplinkPost: (loading: boolean) => void;
  consumeDeeplink: () => void;
};

const useDeeplinkStore = create<DeeplinkState>(set => ({
  pendingDeeplink: null,
  isLoadingDeeplinkReel: false,
  isLoadingDeeplinkPost: false,

  setPendingDeeplink: params => set({ pendingDeeplink: params }),

  setIsLoadingDeeplinkReel: loading => set({ isLoadingDeeplinkReel: loading }),
  setIsLoadingDeeplinkPost: loading => set({ isLoadingDeeplinkPost: loading }),

  consumeDeeplink: () =>
    set({
      pendingDeeplink: null,
      isLoadingDeeplinkReel: false,
      isLoadingDeeplinkPost: false,
    }),
}));

export default useDeeplinkStore;
