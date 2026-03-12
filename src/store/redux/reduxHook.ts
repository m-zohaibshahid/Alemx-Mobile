import { useSelector } from 'react-redux';
import store from './store';

export const useXmppConnectionStatus = () =>
  useSelector(state => state.loggedInUserData.xmppStatus);
export const useTextMessage = (userId: string) =>
  useSelector(state => state.draftData.data[userId]?.text);
export const useAudioRecording = userId =>
  useSelector(state => state.draftData.data[userId]?.audioRecord);
export const useAudioRecordTime = userId =>
  useSelector(state => state.draftData.data[userId]?.audioRecordTime);

export const getMediaProgress = msgId => store.getState().progressData[msgId];
export const getAudioRecording = userId =>
  store.getState().draftData.data[userId]?.audioRecord;
export const getAudioRecordTime = userId =>
  store.getState().draftData.data[userId]?.audioRecordTime;
