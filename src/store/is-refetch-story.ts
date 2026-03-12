import { create } from 'zustand';

type RefetchStoryState = {
  isRefetchStory: boolean;
  toggleIsRefetchStory: () => void;
};

const useRefetchStory = create<RefetchStoryState>()(set => ({
  isRefetchStory: false,

  toggleIsRefetchStory: () =>
    set(state => ({ isRefetchStory: !state.isRefetchStory }))
}));

export default useRefetchStory;
