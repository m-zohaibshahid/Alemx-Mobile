import { create } from 'zustand';

type RefetchFeedStoriesState = {
  isRefetchFeedStories: boolean;
  toggleIsRefetchFeedStories: () => void;
};

const useRefetchFeedStories = create<RefetchFeedStoriesState>()(set => ({
  isRefetchFeedStories: false,

  toggleIsRefetchFeedStories: () =>
    set(state => ({ isRefetchFeedStories: !state.isRefetchFeedStories }))
}));

export default useRefetchFeedStories;
