import React from 'react';
import { TouchableOpacity } from 'react-native';
import MicrophoneIcon from 'assets/svgs/microphone-recording.svg';
import PauseIcon from 'assets/svgs/pause.svg';

interface RecordingPauseOverlayProps {
  isPaused: boolean;
  onPress: () => void;
}

export function RecordingPauseOverlay({ isPaused, onPress }: RecordingPauseOverlayProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="absolute bottom-20 right-0 w-[38px] h-[38px] rounded-[19px] bg-[#1E1F2E] justify-center items-center z-10"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
      }}
      activeOpacity={0.7}
    >
      {isPaused ? (
        <MicrophoneIcon width={20} height={20} color="white" />
      ) : (
        <PauseIcon width={20} height={20} color="white" />
      )}
    </TouchableOpacity>
  );
}
