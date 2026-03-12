import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearState } from './clearSlice';
import store from './store';

interface BookmarkState {
  bookmarkedReels: string[];
}

const initialState: BookmarkState = {
  bookmarkedReels: [],
};

const bookmarkSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    addBookmark(state, action: PayloadAction<string>) {
      const reelId = action.payload;
      if (!state.bookmarkedReels.includes(reelId)) {
        state.bookmarkedReels.push(reelId);
      }
    },
    removeBookmark(state, action: PayloadAction<string>) {
      const reelId = action.payload;
      state.bookmarkedReels = state.bookmarkedReels.filter(id => id !== reelId);
    },
    resetBookmarks() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder.addCase(clearState, () => initialState);
  },
});

export const { addBookmark, removeBookmark, resetBookmarks } = bookmarkSlice.actions;

export default bookmarkSlice.reducer;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
