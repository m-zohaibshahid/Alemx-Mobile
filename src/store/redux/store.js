import { combineReducers, configureStore } from '@reduxjs/toolkit';

import draftReducer from './draftSlice';
import rosterDataReducer from './roasterDataSlice';
import progressDataReducer from './progressDataSlice';
import loggedInUserDataReducer from './loggedInUserDataSlice';
import typingStatusDataReducer from './typingStatusDataSlice';
import bookmarkReducer from './reelDataSlice';
import chatReducer from './chatSlice';
import { saveRecentlySentFilesToStorage } from '../../lib/storage/recentlySentFilesStorage';
import { saveChatCacheToStorage } from '../../lib/storage/chatCacheStorage';

const appReducer = combineReducers({
  draftData: draftReducer,
  roasterData: rosterDataReducer,
  loggedInUserData: loggedInUserDataReducer,
  typingData: typingStatusDataReducer,
  progressData: progressDataReducer,
  bookmarks: bookmarkReducer,
  chat: chatReducer
});

export const rootReducer = (state, action) => {
  if (action.type === 'clearState') {
    state = undefined;
  }

  return appReducer(state, action);
};

const CHAT_CACHE_DEBOUNCE_MS = 500;
let chatCacheDebounceTimer = null;

const recentFilesPersistMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  if (action.type === 'chat/addRecentFilesToChat' || action.type === 'chat/removeChat') {
    const state = store.getState();
    const data = state.chat?.recentlySentFilesByChat;
    if (data && typeof data === 'object') {
      saveRecentlySentFilesToStorage(data);
    }
  }
  const chatCacheActions = [
    'chat/setChats',
    'chat/setMessages',
    'chat/addMessage',
    'chat/updateMessage',
    'chat/removeMessage',
    'chat/updateChat',
    'chat/removeChat',
    'chat/clearMessagesForChat'
  ];
  if (chatCacheActions.includes(action.type)) {
    if (chatCacheDebounceTimer) clearTimeout(chatCacheDebounceTimer);
    chatCacheDebounceTimer = setTimeout(() => {
      chatCacheDebounceTimer = null;
      const state = store.getState();
      const chatState = state.chat;
      if (chatState && typeof chatState.chats === 'object' && Array.isArray(chatState.chatsList)) {
        saveChatCacheToStorage(chatState);
      }
    }, CHAT_CACHE_DEBOUNCE_MS);
  }
  return result;
};

const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false
    }).concat(recentFilesPersistMiddleware)
});

export default store;
