import { useState, useRef, useCallback, useEffect } from 'react';
import { Alert, Platform, AppState, type AppStateStatus } from 'react-native';
import RNFS from 'react-native-fs';
import { RESULTS, openSettings } from 'react-native-permissions';
import {
  type IWaveformRef,
  PlayerState,
  FinishMode,
} from '@simform_solutions/react-native-audio-waveform';
import { requestMicroPhonePermission } from 'lib/utils/permissions';
import { showWarningToast, showErrorToast } from 'lib/utils/toast';
import {
  MAX_RECORDING_DURATION_MS,
  MIN_RECORDING_DURATION_TO_SEND_SEC,
  MAX_AUDIO_FILE_SIZE_BYTES,
} from 'lib/constants/voice-recording';
import {
  uploadMultipleMediaToS3,
  registerMultiplePendingMedia,
  type LocalMediaItem,
} from 'services/chat/media';
import { formatFileSize } from 'lib/utils/compression';
import type { Message as ReduxMessage } from 'store/redux/chatSlice';

export type SendAudioMessageFn = (
  mediaIds: string[],
  replyToMessageId?: string
) => Promise<void>;

export type UseVoiceRecordingParams = {
  chatId: string;
  currentUserId: string | null;
  currentUserInfo: { username?: string; avatar?: string } | null;
  isGroupChat: boolean;
  replyingToMessage: { id: string } | null;
  getChatMessages: (chatId: string) => ReduxMessage[];
  addMessage: (message: ReduxMessage) => void;
  updateMessage: (chatId: string, messageId: string, updates: Partial<ReduxMessage>) => void;
  removeMessage: (chatId: string, messageId: string) => void;
  sendAudioMessage: SendAudioMessageFn;
  setReplyingToMessage: (msg: ReduxMessage | null) => void;
  setReplyingToUserName: (name: string | null) => void;
  groupPermissions?: { slow_mode?: { enabled?: boolean; seconds?: number } } | null;
  setSlowModeCooldownEndByChat?: (fn: (prev: Record<string, number>) => Record<string, number>) => void;
  navigation: { addListener: (type: 'blur', callback: () => void) => () => void };
  setIsSending: (v: boolean) => void;
  onScrollToEnd?: () => void;
};

export function useVoiceRecording(params: UseVoiceRecordingParams) {
  const {
    chatId,
    currentUserId,
    currentUserInfo,
    isGroupChat,
    replyingToMessage,
    getChatMessages,
    addMessage,
    updateMessage,
    removeMessage,
    sendAudioMessage,
    setReplyingToMessage,
    setReplyingToUserName,
    groupPermissions,
    setSlowModeCooldownEndByChat,
    navigation,
    setIsSending,
    onScrollToEnd,
  } = params;

  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingStarting, setIsRecordingStarting] = useState(false);
  const [isRecordingStopped, setIsRecordingStopped] = useState(false);
  const [isRecordingLocked, setIsRecordingLocked] = useState(false);
  const [isRecordingPaused, setIsRecordingPaused] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [shouldStartPlayback, setShouldStartPlayback] = useState(false);
  const [isStaticWaveformReady, setIsStaticWaveformReady] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingPath, setRecordingPath] = useState<string | null>(null);

  const liveWaveformRef = useRef<IWaveformRef>(null);
  const staticWaveformRef = useRef<IWaveformRef>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const recordingStartTimeRef = useRef<number | null>(null);
  const pausedTimeRef = useRef<number>(0);
  const recordingActiveRef = useRef(false);

  const handleMaxDurationReached = useCallback(async () => {
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    try {
      const finalPath = await liveWaveformRef.current?.stopRecord();
      if (finalPath) setRecordingPath(finalPath);
      setIsRecording(false);
      setIsRecordingStarting(false);
      setIsRecordingPaused(true);
      setIsRecordingStopped(true);
      pausedTimeRef.current = 0;
      recordingStartTimeRef.current = null;
      recordingActiveRef.current = false;
      setIsRecordingLocked(true);
    } catch (error) {
      console.error('Error stopping recording at max duration:', error);
    }
  }, []);

  const handleStartRecording = useCallback(async () => {
    try {
      const permissionResult = await requestMicroPhonePermission();
      if (permissionResult !== RESULTS.GRANTED && permissionResult !== RESULTS.LIMITED) {
        const isBlocked = permissionResult === RESULTS.BLOCKED;
        Alert.alert(
          'Microphone permission required',
          'Please allow microphone access to record voice messages.',
          isBlocked
            ? [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => openSettings() },
              ]
            : [{ text: 'OK', style: 'cancel' }]
        );
        return;
      }

      setRecordingTime(0);
      setRecordingPath(null);
      setIsRecordingStarting(true);

      const fileName = `audio_${Date.now()}`;
      const result = await liveWaveformRef.current?.startRecord({
        encoder: 1,
        sampleRate: 44100,
        bitRate: 128000,
        fileNameFormat: fileName,
        useLegacy: false,
      });

      if (!result) {
        setIsRecordingStarting(false);
        showErrorToast('Failed to start recording. Please try again.');
        return;
      }

      recordingActiveRef.current = true;
      const recordingDir =
        Platform.OS === 'ios' ? RNFS.DocumentDirectoryPath : RNFS.CachesDirectoryPath;
      const expectedPath = `${recordingDir}/${fileName}.m4a`;

      setRecordingPath(expectedPath);
      setIsRecording(true);
      setIsRecordingStarting(false);
      setRecordingTime(0);
      recordingStartTimeRef.current = Date.now();

      recordingIntervalRef.current = setInterval(() => {
        if (recordingStartTimeRef.current) {
          const elapsed = Date.now() - recordingStartTimeRef.current;
          setRecordingTime(elapsed);
          if (elapsed >= MAX_RECORDING_DURATION_MS) {
            handleMaxDurationReached();
          }
        }
      }, 100);
    } catch (error: unknown) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
      setIsRecordingStarting(false);
      setRecordingTime(0);
      setRecordingPath(null);
      const message = String(
        error && typeof error === 'object' && 'message' in error
          ? (error as { message?: unknown }).message
          : (error as { code?: unknown })?.code ?? ''
      );
      const isMicInUse = /busy|in use|already in use|audio session|resource|microphone|recording/i.test(message);
      if (isMicInUse) {
        showWarningToast("Microphone is already in use. Voice recording can't start.");
      } else {
        showErrorToast('Failed to start recording. Please try again.');
      }
    }
  }, [handleMaxDurationReached]);

  const stopRecordingAndKeepVisible = useCallback(async () => {
    if (!recordingActiveRef.current) return;
    recordingActiveRef.current = false;
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
    try {
      const finalPath = await liveWaveformRef.current?.stopRecord();
      if (finalPath) setRecordingPath(finalPath);
      setIsRecording(false);
      setIsRecordingStarting(false);
      setIsRecordingStopped(true);
      setIsRecordingPaused(true);
      setIsRecordingLocked(true);
      recordingStartTimeRef.current = null;
      pausedTimeRef.current = 0;
    } catch (e) {
      console.error('Error finalizing recording on leave/background', e);
    }
  }, []);

  const handleLockRecording = useCallback(() => {
    setIsRecordingLocked(true);
  }, []);

  const handleStopRecording = useCallback(async (): Promise<string | null> => {
    try {
      recordingActiveRef.current = false;
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      const filePath = await liveWaveformRef.current?.stopRecord();
      setIsRecording(false);
      setIsRecordingStarting(false);
      setShouldStartPlayback(false);
      setIsRecordingLocked(false);
      setIsRecordingPaused(false);
      recordingStartTimeRef.current = null;
      pausedTimeRef.current = 0;
      return filePath ?? null;
    } catch (error) {
      console.error('Error stopping recording:', error);
      setIsRecording(false);
      setIsRecordingStarting(false);
      setIsRecordingStopped(false);
      setIsRecordingLocked(false);
      setIsRecordingPaused(false);
      recordingStartTimeRef.current = null;
      pausedTimeRef.current = 0;
      return null;
    }
  }, []);

  const handlePauseRecording = useCallback(async () => {
    try {
      if (isRecordingStopped) return;

      if (isRecordingPaused) {
        if (isPlayingAudio) {
          try {
            await staticWaveformRef.current?.stopPlayer();
            setIsPlayingAudio(false);
          } catch (error) {
            console.error('Error stopping playback before resume:', error);
          }
        }
        const result = await liveWaveformRef.current?.resumeRecord();
        if (result) {
          setIsRecordingPaused(false);
          if (recordingStartTimeRef.current && pausedTimeRef.current > 0) {
            const pauseDuration = Date.now() - pausedTimeRef.current;
            recordingStartTimeRef.current += pauseDuration;
          }
          pausedTimeRef.current = 0;
          recordingIntervalRef.current = setInterval(() => {
            if (recordingStartTimeRef.current) {
              const elapsed = Date.now() - recordingStartTimeRef.current;
              setRecordingTime(elapsed);
              if (elapsed >= MAX_RECORDING_DURATION_MS) {
                handleMaxDurationReached();
              }
            }
          }, 100);
        }
      } else {
        try {
          const stoppedPath = await liveWaveformRef.current?.stopRecord();
          if (recordingIntervalRef.current) {
            clearInterval(recordingIntervalRef.current);
            recordingIntervalRef.current = null;
          }
          if (stoppedPath) {
            setRecordingPath(stoppedPath);
            setIsRecording(false);
            setIsRecordingStopped(true);
            setIsRecordingPaused(true);
            recordingStartTimeRef.current = null;
            pausedTimeRef.current = 0;
          } else if (recordingPath) {
            setRecordingPath(recordingPath);
            setIsRecording(false);
            setIsRecordingStopped(true);
            setIsRecordingPaused(true);
            recordingStartTimeRef.current = null;
            pausedTimeRef.current = 0;
          } else {
            setIsRecordingPaused(true);
            pausedTimeRef.current = Date.now();
            if (recordingIntervalRef.current) {
              clearInterval(recordingIntervalRef.current);
              recordingIntervalRef.current = null;
            }
          }
        } catch (err) {
          console.error('Error pausing/finalizing recording:', err);
          setIsRecordingPaused(true);
          pausedTimeRef.current = Date.now();
          if (recordingIntervalRef.current) {
            clearInterval(recordingIntervalRef.current);
            recordingIntervalRef.current = null;
          }
        }
      }
    } catch (error) {
      console.error('Error pausing/resuming recording:', error);
    }
  }, [isRecordingStopped, isRecordingPaused, isPlayingAudio, recordingPath, handleMaxDurationReached]);

  const handlePlayRecording = useCallback(async () => {
    try {
      if (isRecording && !isRecordingPaused) return;
      if (!recordingPath) return;

      if (isPlayingAudio) {
        await staticWaveformRef.current?.stopPlayer();
        setIsPlayingAudio(false);
        return;
      }

      if (!staticWaveformRef.current) {
        setShouldStartPlayback(true);
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
      const result = await staticWaveformRef.current.startPlayer({
        finishMode: FinishMode.stop,
      });
      if (result) setIsPlayingAudio(true);
    } catch (error) {
      console.error('Error during playback:', error);
      setIsPlayingAudio(false);
      try {
        await staticWaveformRef.current?.stopPlayer();
      } catch {
        // ignore
      }
    }
  }, [isRecording, isRecordingPaused, isPlayingAudio, recordingPath]);

  const handlePlaybackStateChange = useCallback((playerState: PlayerState) => {
    if (playerState === PlayerState.playing) {
      setIsPlayingAudio(true);
    } else {
      setIsPlayingAudio(false);
    }
  }, []);

  const handleStaticWaveformLoadState = useCallback((loaded: boolean) => {
    setIsStaticWaveformReady(loaded);
  }, []);

  useEffect(() => {
    setIsStaticWaveformReady(false);
  }, [recordingPath]);

  useEffect(() => {
    if (!shouldStartPlayback || !staticWaveformRef.current || !recordingPath) return;
    const startPlayback = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (!staticWaveformRef.current) return;
        const result = await staticWaveformRef.current.startPlayer({
          finishMode: FinishMode.stop,
        });
        if (result) setIsPlayingAudio(true);
      } catch (error) {
        console.error('Error starting deferred playback:', error);
      } finally {
        setShouldStartPlayback(false);
      }
    };
    startPlayback();
  }, [shouldStartPlayback, recordingPath]);

  const handleCancelRecording = useCallback(async () => {
    if (isPlayingAudio) {
      try {
        await staticWaveformRef.current?.stopPlayer();
        setIsPlayingAudio(false);
      } catch (error) {
        console.error('Error stopping playback:', error);
      }
    }
    if (isRecording || isRecordingPaused) {
      try {
        await liveWaveformRef.current?.stopRecord();
      } catch (error) {
        console.error('Error stopping recorder on cancel:', error);
      }
    }
    await handleStopRecording();
    setRecordingPath(null);
    setRecordingTime(0);
    setIsRecordingStopped(false);
    setIsRecordingLocked(false);
    setIsRecordingPaused(false);
    setIsRecordingStarting(false);
    setShouldStartPlayback(false);
  }, [isPlayingAudio, isRecording, isRecordingPaused, handleStopRecording]);

  const handleSendRecording = useCallback(async () => {
    if (!chatId) return;

    const tempId = `temp-audio-${Date.now()}`;
    let optimisticAdded = false;

    try {
      const durationSeconds = recordingTime / 1000;
      if (durationSeconds < MIN_RECORDING_DURATION_TO_SEND_SEC) {
        await handleCancelRecording();
        return;
      }

      let audioPath = recordingPath;
      if (!audioPath) {
        if (isRecording || isRecordingPaused || isRecordingStarting) {
          const stoppedPath = await handleStopRecording();
          if (!stoppedPath) {
            showErrorToast('Recording not found');
            return;
          }
          audioPath = stoppedPath;
          setRecordingPath(stoppedPath);
        } else {
          showErrorToast('Recording not found');
          return;
        }
      } else if (!isRecordingStopped) {
        const stoppedPath = await handleStopRecording();
        if (!stoppedPath) {
          showErrorToast('Recording not found');
          return;
        }
        audioPath = stoppedPath;
      }

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      setIsRecording(false);
      setIsRecordingStarting(false);
      setShouldStartPlayback(false);
      setRecordingPath(null);
      setRecordingTime(0);
      setIsRecordingStopped(false);
      setIsRecordingLocked(false);
      setIsRecordingPaused(false);
      setIsPlayingAudio(false);
      recordingStartTimeRef.current = null;
      pausedTimeRef.current = 0;
      try {
        await staticWaveformRef.current?.stopPlayer();
      } catch {
        // ignore
      }

      setIsSending(true);

      const filePath = audioPath.replace('file://', '');
      const fileExists = await RNFS.exists(filePath);
      if (!fileExists) {
        showErrorToast('Recording file not found');
        setIsSending(false);
        return;
      }

      const fileStats = await RNFS.stat(filePath);
      const fileName = `audio_${Date.now()}.m4a`;
      const audioFileSize = fileStats.size || 0;

      if (audioFileSize > MAX_AUDIO_FILE_SIZE_BYTES) {
        const maxMB = MAX_AUDIO_FILE_SIZE_BYTES / (1024 * 1024);
        showErrorToast(`Audio file is too large. Maximum size is ${maxMB}MB.`);
        setIsSending(false);
        return;
      }

      const audioMediaItem: LocalMediaItem = {
        uri: audioPath,
        type: 'audio',
        mimeType: 'audio/aac',
        fileName,
        fileSize: audioFileSize,
        duration: Math.round(recordingTime / 1000),
      };

      const existingMessages = getChatMessages(chatId);
      const maxTimestamp =
        existingMessages.length > 0
          ? Math.max(...existingMessages.map((m) => m.timestamp))
          : 0;
      const optimisticTimestamp = Math.max(maxTimestamp + 100, Date.now() + 100);

      const optimisticMessage: ReduxMessage = {
        id: tempId,
        chatId,
        senderId: currentUserId!,
        senderName: currentUserInfo?.username ?? 'You',
        senderAvatar: currentUserInfo?.avatar,
        content: '',
        type: 'audio',
        timestamp: optimisticTimestamp,
        isRead: false,
        isSent: true,
        isEdited: false,
        isDeleted: false,
        status: 'PENDING',
        uploadProgress: 0,
        mediaIds: [],
        fileUrl: audioPath,
        fileName,
        fileSize: fileStats.size || 0,
        metadata: { duration: Math.round(recordingTime / 1000) },
        replyTo: replyingToMessage?.id,
      };

      addMessage(optimisticMessage);
      optimisticAdded = true;
      onScrollToEnd?.();

      const pendingUploads = await uploadMultipleMediaToS3([audioMediaItem], (progress) => {
        updateMessage(chatId, tempId, { uploadProgress: progress });
      });

      if (pendingUploads.length === 0) {
        showErrorToast('Failed to upload audio. Please try again.');
        if (optimisticAdded) removeMessage(chatId, tempId);
        setIsSending(false);
        return;
      }

      const registerResults = await registerMultiplePendingMedia(pendingUploads);
      if (registerResults.length === 0) {
        showErrorToast('Failed to process audio. Please try again.');
        if (optimisticAdded) removeMessage(chatId, tempId);
        setIsSending(false);
        return;
      }

      const mediaId = registerResults[0].mediaId;
      updateMessage(chatId, tempId, { mediaIds: [mediaId], uploadProgress: 1 });

      await sendAudioMessage([mediaId], replyingToMessage?.id);

      if (replyingToMessage) {
        setReplyingToMessage(null);
        setReplyingToUserName(null);
      }

      if (
        isGroupChat &&
        chatId &&
        groupPermissions?.slow_mode?.enabled &&
        typeof groupPermissions.slow_mode.seconds === 'number'
      ) {
        setSlowModeCooldownEndByChat?.((prev) => ({
          ...prev,
          [chatId]: Date.now() + groupPermissions!.slow_mode!.seconds! * 1000,
        }));
      }
    } catch (error: unknown) {
      console.error('Error sending audio recording:', error);
      if (optimisticAdded) removeMessage(chatId, tempId);
      const errorMessage =
        error &&
        typeof error === 'object' &&
        'response' in error &&
        error.response &&
        typeof (error.response as { data?: { message?: string } }).data?.message === 'string'
          ? (error.response as { data: { message: string } }).data.message
          : error && typeof error === 'object' && 'message' in error
            ? String((error as { message: unknown }).message)
            : 'Failed to send audio message. Please try again.';
      showErrorToast(errorMessage);

      try {
        if (isPlayingAudio) await staticWaveformRef.current?.stopPlayer();
        if (isRecording) await liveWaveformRef.current?.stopRecord();
      } catch (cleanupError) {
        console.error('Error during cleanup after send failure:', cleanupError);
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }
      setIsRecording(false);
      setIsRecordingStarting(false);
      setShouldStartPlayback(false);
      setRecordingPath(null);
      setRecordingTime(0);
      setIsRecordingStopped(false);
      setIsRecordingLocked(false);
      setIsRecordingPaused(false);
      setIsPlayingAudio(false);
      recordingStartTimeRef.current = null;
      pausedTimeRef.current = 0;
    } finally {
      setIsSending(false);
    }
  }, [
    chatId,
    recordingTime,
    recordingPath,
    isRecording,
    isRecordingPaused,
    isRecordingStarting,
    isRecordingStopped,
    isPlayingAudio,
    currentUserId,
    currentUserInfo,
    replyingToMessage,
    getChatMessages,
    addMessage,
    updateMessage,
    removeMessage,
    sendAudioMessage,
    setReplyingToMessage,
    setReplyingToUserName,
    isGroupChat,
    groupPermissions,
    setSlowModeCooldownEndByChat,
    setIsSending,
    onScrollToEnd,
    handleStopRecording,
    handleCancelRecording,
  ]);

  useEffect(() => {
    const unsubBlur = navigation.addListener('blur', () => {
      stopRecordingAndKeepVisible();
    });
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        stopRecordingAndKeepVisible();
      }
    });
    return () => {
      unsubBlur();
      sub.remove();
    };
  }, [navigation, stopRecordingAndKeepVisible]);

  useEffect(() => {
    return () => {
      recordingActiveRef.current = false;
      staticWaveformRef.current?.stopPlayer().catch(() => {});
      liveWaveformRef.current?.stopRecord().catch(() => {});
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, []);

  return {
    // state
    isRecording,
    isRecordingStarting,
    isRecordingStopped,
    isRecordingLocked,
    isRecordingPaused,
    isPlayingAudio,
    recordingTime,
    recordingPath,
    // refs
    liveWaveformRef,
    staticWaveformRef,
    // handlers
    handleStartRecording,
    handleStopRecording,
    handleSendRecording,
    handleCancelRecording,
    handlePauseRecording,
    handlePlayRecording,
    handleLockRecording,
    handlePlaybackStateChange,
    handleStaticWaveformLoadState,
    stopRecordingAndKeepVisible,
    // constant for UI
    maxRecordingDurationMs: MAX_RECORDING_DURATION_MS,
  };
}
