/**
 * Voice recording limits and tuning.
 * Used by useVoiceRecording and Messages screen.
 */

/** Max recording duration in milliseconds (60 seconds). */
export const MAX_RECORDING_DURATION_MS = 60_000;

/** Min duration in seconds required to allow send (shorter recordings are cancelled). */
export const MIN_RECORDING_DURATION_TO_SEND_SEC = 1;

/** Max audio file size in bytes (50MB) for upload validation. */
export const MAX_AUDIO_FILE_SIZE_BYTES = 50 * 1024 * 1024;

export type RecordingState = {
  isRecording: boolean;
  isRecordingStarting: boolean;
  isRecordingStopped: boolean;
  isRecordingLocked: boolean;
  isRecordingPaused: boolean;
  isPlayingAudio: boolean;
  shouldStartPlayback: boolean;
  isStaticWaveformReady: boolean;
  recordingTime: number;
  recordingPath: string | null;
};
