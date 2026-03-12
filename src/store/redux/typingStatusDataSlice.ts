import { createSlice } from '@reduxjs/toolkit';
import { clearState } from './clearSlice';


export type TypingUserData = {
  fromUserId: string;
  groupId: null | string;
  msgType: 'composing'
};

export type TypingInitialState = {
  users: TypingUserData[];
};

const initialState: TypingInitialState = {
  users: [],
};

const typingStatusDataSlice = createSlice({
  name: 'presenceData',
  initialState,
  reducers: {
    resetTypingStatusData() {
      return { ...initialState };
    },
    setTypingStatus(state, action) {
      const { groupId } = action.payload as TypingUserData;

      if (groupId) {
        // state[groupId] = action.payload;
      } else {
        state.users = [...state.users, action.payload]
      }
    },
    resetTypingStatus(state, action) {
      const { fromUserId, groupId } = action.payload;

      if (groupId) {
        // delete state[groupId];
      } else {
        state.users = state.users.filter((user) => user.fromUserId != fromUserId);
        // delete state[fromUserId];
      }
    },
    extraReducers: builder => {
      // @ts-ignore
      builder.addCase(clearState, () => initialState);
    },
  },
});

export const { resetTypingStatusData, setTypingStatus, resetTypingStatus } = typingStatusDataSlice.actions;

export default typingStatusDataSlice.reducer;
