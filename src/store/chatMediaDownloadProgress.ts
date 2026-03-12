import { create } from 'zustand';

type ProgressState = Record<string, number>;

type ChatMediaDownloadProgressStore = ProgressState & {
  setProgress: (mediaId: string, percent: number) => void;
  removeProgress: (mediaId: string) => void;
};

export const useChatMediaDownloadProgressStore = create<ChatMediaDownloadProgressStore>()((set) => ({
  setProgress: (mediaId, percent) =>
    set((state) => ({ [mediaId]: Math.min(100, Math.max(0, percent)) })),
  removeProgress: (mediaId) =>
    set((state) => {
      const next = { ...state };
      delete next[mediaId];
      return next;
    }),
}));
