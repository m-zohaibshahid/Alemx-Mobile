import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import SendIcon from 'assets/svgs/send.svg';
import CheckmarkIcon from 'assets/svgs/checkmark-white.svg';
import MicrophoneIcon from 'assets/svgs/microphone-recording.svg';
import VideoIcon from 'assets/svgs/video-play.svg';
import { RecordingGestureButton } from '../../recording-lock-button';
import { MicButtonWithWave } from 'components/mic-buttonwave';

export type ActionButtonVariant =
  | 'send'
  | 'edit'
  | 'recording-send'
  | 'mic'
  | 'video';

interface InputBarActionButtonProps {
  variant: ActionButtonVariant;
  onPress: () => void;
  disabled?: boolean;
  onRecordingModeToggle?: () => void;
  onRecordingStart?: () => void;
  onRecordingCancel?: () => void;
  onRecordingLock?: () => void;
  onRecordingSend?: () => void;
  isRecordingLocked?: boolean;
  isRecordingPaused?: boolean;
  isRecordingStopped?: boolean;
  isRecording?: boolean;
  isRecordingStarting?: boolean;
}

export function InputBarActionButton({
  variant,
  onPress,
  disabled = false,
  onRecordingModeToggle,
  onRecordingStart,
  onRecordingCancel,
  onRecordingLock,
  onRecordingSend,
  isRecordingLocked = false,
  isRecordingPaused = false,
  isRecordingStopped = false,
  isRecording = false,
  isRecordingStarting = false,
}: InputBarActionButtonProps) {
  const buttonStyle = disabled ? { opacity: 0.5 } : undefined;
  const primaryButtonClass =
    'w-[38px] h-[38px] rounded-[19px] bg-[#E63855] justify-center items-center';

  if (variant === 'edit') {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        className={primaryButtonClass}
        style={buttonStyle}
        disabled={disabled}
      >
        <CheckmarkIcon width={30} height={40} />
      </TouchableOpacity>
    );
  }

  if (variant === 'send') {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        className={primaryButtonClass}
        style={buttonStyle}
        disabled={disabled}
      >
        <SendIcon width={20} height={20} />
      </TouchableOpacity>
    );
  }

  if (variant === 'video') {
    return (
      <TouchableOpacity
        onPress={onRecordingModeToggle ?? (() => {})}
        activeOpacity={0.7}
        className="w-[38px] h-[38px] rounded-[19px] bg-[#181A2A] justify-center items-center"
        style={buttonStyle}
        disabled={disabled}
      >
        <VideoIcon color="white" width={22} height={22} />
      </TouchableOpacity>
    );
  }

  if (variant === 'mic') {
    return (
      <View className="w-[38px] h-[38px] rounded-[19px] bg-[#181A2A] justify-center items-center">
        <RecordingGestureButton
          onTap={onRecordingModeToggle}
          onStart={onRecordingStart}
          onCancel={onRecordingCancel}
          onLock={onRecordingLock}
          onSend={onRecordingSend}
          isRecordingLocked={isRecordingLocked}
          isRecordingPaused={isRecordingPaused}
          isRecordingStopped={isRecordingStopped}
          disabled={disabled}
          isRecording={isRecording || isRecordingStarting}
        >
          <MicButtonWithWave
            icon={<MicrophoneIcon width={isRecording ? 30 : 22} height={isRecording ? 30 : 22} color="white" />}
            isRecording={isRecording || isRecordingStarting}
            backgroundColor="#E63855"
          />
        </RecordingGestureButton>
      </View>
    );
  }

  return null;
}
